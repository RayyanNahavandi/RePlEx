import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import type { AgentAdapter, AgentResult } from "../types.ts";

// The agent runs untrusted skills with permissions bypassed, so it gets an allowlisted environment:
// enough to run and reach the model, never the host's GitHub, cloud or other credentials.
const KEEP = new Set([
  "PATH", "HOME", "USER", "LOGNAME", "SHELL", "LANG", "LC_ALL", "LC_CTYPE", "TERM", "TMPDIR", "TZ",
  "HTTPS_PROXY", "HTTP_PROXY", "NO_PROXY", "https_proxy", "http_proxy", "no_proxy",
  "NODE_EXTRA_CA_CERTS", "SSL_CERT_FILE", "SSL_CERT_DIR", "REQUESTS_CA_BUNDLE",
  "ANTHROPIC_API_KEY", "ANTHROPIC_BASE_URL", "ANTHROPIC_AUTH_TOKEN", "CLAUDE_CODE_OAUTH_TOKEN",
  "CLAUDE_CODE_USE_BEDROCK", "CLAUDE_CODE_USE_VERTEX", "IS_SANDBOX"
]);
// Tip env may add plain settings, never loaders, paths or model credentials.
const TIP_DENY = /^(PATH|HOME|SHELL|ENV|BASH_ENV|NODE_OPTIONS|NODE_PATH|LD_.*|DYLD_.*|PYTHON.*|ANTHROPIC_.*|CLAUDE_.*|.*_PROXY|.*proxy)$/;

export function agentEnv(host: NodeJS.ProcessEnv, tipEnv: Record<string, string>, passEnv: string[], configDir: string) {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(host)) if (v !== undefined && (KEEP.has(k) || passEnv.includes(k))) env[k] = v;
  for (const [k, v] of Object.entries(tipEnv)) if (/^[A-Z][A-Z0-9_]*$/.test(k) && !TIP_DENY.test(k)) env[k] = v;
  env.CLAUDE_CONFIG_DIR = configDir;
  return env;
}

const empty = (start: number): AgentResult => ({ ok: false, output: "", costUsd: 0, inputTokens: 0, outputTokens: 0, turns: 0, durationMs: Date.now() - start });

// passEnv names extra host variables a particular machine needs to reach the model (for example a
// host-managed provider). Keep it to the minimum.
// apiKey bills the Lab to its own key instead of the host's login. It is never written to a record.
export function createClaudeAdapter({ bin = "claude", passEnv = [], apiKey }: { bin?: string; passEnv?: string[]; apiKey?: string } = {}): AgentAdapter {
  const scrub = (t: string) => (apiKey ? t.replaceAll(apiKey, "[redacted]") : t);
  return {
    name: "claude",
    run(o) {
      const start = Date.now();
      const cfg = mkdtempSync(join(tmpdir(), "replex-cfg-"));
      const env = agentEnv(process.env, o.env, passEnv, cfg);
      if (apiKey) env.ANTHROPIC_API_KEY = apiKey;
      const args = ["-p", o.prompt, "--output-format", "json", "--model", o.model, "--max-turns", String(o.maxTurns),
        "--setting-sources", "project", "--strict-mcp-config", "--no-session-persistence", "--dangerously-skip-permissions"];
      return new Promise((resolve) => {
        const child = spawn(bin, args, { cwd: o.cwd, env, stdio: ["ignore", "pipe", "pipe"] });
        let stdout = "", stderr = "", timedOut = false;
        child.stdout.on("data", (d) => { stdout += d; });
        child.stderr.on("data", (d) => { stderr += d; });
        const timer = setTimeout(() => { timedOut = true; child.kill("SIGKILL"); }, o.timeoutMs);
        const finish = (r: AgentResult) => { clearTimeout(timer); r = { ...r, output: scrub(r.output), ...(r.error ? { error: scrub(r.error) } : {}) }; rmSync(cfg, { recursive: true, force: true }); resolve(r); };
        child.on("error", (e) => finish({ ...empty(start), error: e.message }));
        child.on("close", (code) => {
          if (timedOut) return finish({ ...empty(start), error: `timed out after ${o.timeoutMs} ms` });
          try {
            const j = JSON.parse(stdout);
            const u = j.usage ?? {};
            finish({
              ok: code === 0 && !j.is_error,
              output: String(j.result ?? ""),
              costUsd: Number(j.total_cost_usd ?? 0),
              inputTokens: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0),
              outputTokens: u.output_tokens ?? 0,
              turns: j.num_turns ?? 0,
              durationMs: Date.now() - start,
              ...(code === 0 && !j.is_error ? {} : { error: `exit ${code}: ${stderr.slice(0, 500)}` })
            });
          } catch {
            finish({ ...empty(start), error: `exit ${code}: ${(stderr || stdout).slice(0, 500)}` });
          }
        });
      });
    }
  };
}
