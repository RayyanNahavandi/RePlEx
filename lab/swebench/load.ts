import { readFileSync } from "node:fs";

// One SWE-bench dataset row, with the fields RePlEx needs. FAIL_TO_PASS/PASS_TO_PASS arrive as
// JSON-encoded strings in the dataset and are decoded here into string arrays.
export interface SweBenchInstance {
  instanceId: string;
  repo: string;
  baseCommit: string;
  patch: string;
  testPatch: string;
  problemStatement: string;
  failToPass: string[];
  passToPass: string[];
  environmentSetupCommit: string;
  version: string;
}

const str = (v: unknown) => typeof v === "string" && v.trim().length > 0;

function jsonStringList(raw: unknown, label: string, fail: (why: string) => never): string[] {
  if (typeof raw !== "string") fail(`${label} must be a JSON-encoded string`);
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw as string);
  } catch {
    fail(`${label} is not valid JSON`);
  }
  if (!Array.isArray(parsed) || !parsed.every((x) => typeof x === "string")) fail(`${label} must be a JSON list of strings`);
  return parsed as string[];
}

export function parseInstance(obj: Record<string, unknown>): SweBenchInstance {
  const id = obj.instance_id;
  const where = str(id) ? String(id) : "instance";
  const fail = (why: string): never => {
    throw new Error(`${where}: ${why}`);
  };
  if (!str(id)) fail("missing instance_id");
  if (!str(obj.repo) || !/^[^/\s]+\/[^/\s]+$/.test(String(obj.repo))) fail("repo must be owner/name");
  if (!str(obj.base_commit) || !/^[0-9a-f]{7,40}$/.test(String(obj.base_commit))) fail("base_commit must be a git hash");
  for (const k of ["problem_statement", "environment_setup_commit", "version"]) if (!str(obj[k])) fail(`missing ${k}`);
  const failToPass = jsonStringList(obj.FAIL_TO_PASS, "FAIL_TO_PASS", fail);
  if (failToPass.length === 0) fail("FAIL_TO_PASS must list at least one test");
  const passToPass = jsonStringList(obj.PASS_TO_PASS, "PASS_TO_PASS", fail);
  return {
    instanceId: String(id),
    repo: String(obj.repo),
    baseCommit: String(obj.base_commit),
    patch: typeof obj.patch === "string" ? obj.patch : "",
    testPatch: typeof obj.test_patch === "string" ? obj.test_patch : "",
    problemStatement: String(obj.problem_statement),
    failToPass,
    passToPass,
    environmentSetupCommit: String(obj.environment_setup_commit),
    version: String(obj.version)
  };
}

// Read a SWE-bench dataset exported to JSONL (one instance per line). The export is a zero-dependency
// snapshot; producing it from HuggingFace is a one-liner in the Python env the harness already needs.
export function loadInstances(file: string): SweBenchInstance[] {
  const out: SweBenchInstance[] = [];
  const lines = readFileSync(file, "utf8").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.length === 0) continue;
    let obj: unknown;
    try {
      obj = JSON.parse(line);
    } catch (e) {
      throw new Error(`${file} line ${i + 1}: not valid JSON (${(e as Error).message})`);
    }
    out.push(parseInstance(obj as Record<string, unknown>));
  }
  return out;
}
