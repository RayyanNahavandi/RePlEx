# Enterprise Autonomous Agent Architecture (EAAA)
## High-Assurance Deterministic Governance, Token Optimization, and Subagent Orchestration
**Standard Specification & Enterprise Reference Architecture**  
*Status: personal framework. Not affiliated with or endorsed by any organization.*  
*Written with high-assurance teams in mind: enterprise, research labs and regulated engineering.*  

---

## Executive Summary & Design Philosophy

As autonomous coding agents transition from conversational novelties into daily software engineering workflows, enterprise teams encounter three systemic failure modes:
1. **Context Window Degradation & Token Bleed:** Agentic context rapidly pollutes with compiler noise, verbose logs, and multi-thousand-line source dumps, degrading reasoning fidelity and exhausting rate limits.
2. **Cognitive Drift & "AI Slop":** Autonomous models default to speculative architectures, boilerplate wrappers, hallucinations, and unverified assumptions without deterministic guardrails.
3. **Safety & Compliance Gaps:** Relying on LLM system prompt instructions to maintain safety boundaries fails against prompt injection, hallucinated parameters, and accidental destructive operations.

The **Enterprise Autonomous Agent Architecture (EAAA)** resolves these vulnerabilities through a multi-tier, defense-in-depth model built on four foundational pillars:

```mermaid
flowchart TD
    subgraph EnterpriseHarness["Enterprise Agent Harness (Antigravity / Claude Code / Cursor / CLI)"]
        Supervisor["Supervisor Agent (Planning & Governance)"]
        Council["Multi-Perspective Subagent Council (Architect, Red Team, Spec/Standards Review)"]
    end

    subgraph DeterministicSecurity["Deterministic Security Gate (0 LLM Tokens, Milliseconds)"]
        PreToolHooks["PreToolUse Interceptors\n(Command Safety, Secret Leak, Scope Guard)"]
        PostToolHooks["PostToolUse Validators\n(AST Linting, Formatter, Auto-Test)"]
    end

    subgraph OptimizationLayer["Context & Token Optimization Engine"]
        RTK["RTK (Rust Token Killer)\nCommand Output Condensation"]
        AST["ast-outline (tree-sitter)\nSkeleton Symbol Navigation"]
        Headroom["Headroom Daemon (Local Proxy)\nCCR TTL, Response Shaper, Offline Cache"]
    end

    subgraph ExecutionTarget["Target Host System / Workspace"]
        Filesystem["Target Codebase & AST"]
        HostProcesses["Sandboxed Shell & Test Runner"]
    end

    Supervisor --> PreToolHooks
    Council --> PreToolHooks
    PreToolHooks --> RTK
    RTK --> HostProcesses
    HostProcesses --> PostToolHooks
    Filesystem --> AST
    AST --> Supervisor
    Supervisor --> Headroom
```

### The Four Foundational Pillars

| Pillar | Principle | Core Mechanism | Enterprise Impact |
| :--- | :--- | :--- | :--- |
| **1. Deterministic Safety** | Mechanical guardrails over prompt suggestions | Pre/post tool hooks that run in milliseconds with 0 token overhead | Eliminates accidental data destruction, credential exposure, and unauthorized network calls. |
| **2. Maximum Token Efficiency** | Context is precious working memory | Context compression (Headroom), CLI output condensation (RTK), and AST outlines | Aims to cut context tokens and keep reasoning in the "Smart Zone". Vendor claims range from 15% to 90%, so adopt only after the RePlEx Lab measures it. |
| **3. Architecture-First Governance** | Facts are the agent's job; decisions are the user's | A 6-stage loop with Dual-Desk review, inspired by Matt Pocock's skills | Prevents speculative over-engineering, code sprawl, and untested assumptions. |
| **4. Anti-Slop Minimalism** | The senior-developer simplicity filter (Ponytail) | Strict rule invariants: native features first, shortest working diff, standard markdown | Guarantees auditable, human-grade diffs with zero conversational filler or verbose apologies. |

---

## 1. Deterministic Security & Tool Execution Guardrails

Enterprise environments require absolute assurance that autonomous agents cannot execute destructive shell commands, leak credentials, or violate workspace boundaries. EAAA enforces **deterministic pre-execution interceptors** running natively on the host OS prior to tool dispatch.

### 1.1 Architecture & Event Lifecycle

Unlike system prompt rules (which models can overlook under context pressure), hooks run deterministically in milliseconds with **0 LLM token overhead**:

```
Agent Tool Dispatch Request
         │
         ▼
[PreToolUse Hook Interceptor]
   ├── Check 1: Command Safety Guard (Block dangerous syntax: sudo, rm -rf, raw host installs)
   ├── Check 2: Secret Leak Guard (Regex & entropy scan for API keys, AWS creds, JWTs, private keys)
   ├── Check 3: Large File Read Nudge (Advisory warning to use AST outlines on source files >100 lines)
   └── Check 4: Supervisor Boundary Guard (Cap supervisor reconnaissance turns to 3 before delegation) [not yet implemented]
         │
    ┌────┴───────────────────────────┐
    ▼                                ▼
[DENIED] (Exit code 2)           [ALLOWED] (Exit code 0)
Tool blocked immediately;        Command sanitized & dispatched
Actionable remediation to agent  to sandboxed execution
```

### 1.2 Core Security Hook Catalogue

The framework implements a standardized suite of deterministic security guards:

```json
{
  "$schema": "https://json.schemastore.org/antigravity-hooks.json",
  "command-safety-guard": {
    "enabled": true,
    "PreToolUse": [
      {
        "matcher": "run_command",
        "hooks": [
          {
            "type": "command",
            "command": "python3 $HOME/.config/agentic/hooks/pre_command_guard.py",
            "timeout": 5
          }
        ]
      }
    ]
  },
  "secret-leak-guard": {
    "enabled": true,
    "PreToolUse": [
      {
        "matcher": "run_command|write_file|edit_file",
        "hooks": [
          {
            "type": "command",
            "command": "python3 $HOME/.config/agentic/hooks/secret_leak_guard.py",
            "timeout": 5
          }
        ]
      }
    ]
  },
  "ast-outline-read-nudge": {
    "enabled": true,
    "PreToolUse": [
      {
        "matcher": "read_file|view_file",
        "hooks": [
          {
            "type": "command",
            "command": "python3 $HOME/.config/agentic/hooks/ast_outline_nudge.py",
            "timeout": 5
          }
        ]
      }
    ]
  }
}
```

> **Claude Code format.** The block above uses Antigravity-style names. In Claude Code, hooks live in `.claude/settings.json` under `hooks.PreToolUse`, match the tool names `Bash`, `Write`, `Edit`, `MultiEdit` and `Read`, and block only with exit code 2. Any other non-zero exit lets the call through. Working version in this repo: `.claude/settings.json` and `.claude/hooks/`.

### 1.3 Large File Read Nudge (`ast_outline_nudge.py`)

Reading complete multi-thousand-line files into model context is the leading cause of context bloat. The `ast-outline-read-nudge` hook monitors file read calls:
- Detects unconstrained reads of code files (`.py`, `.ts`, `.rs`, `.go`, etc.) exceeding 300 lines (this repo's setting, tuned in `read-nudge.mjs`).
- Emits a non-blocking advisory notification recommending structural symbol inspection via `ast-outline`.
- Allows execution without stalling if a full read is genuinely intended.

---

## 2. Inference Token Optimization & Local Telemetry-Free Daemon (Headroom)

In high-assurance settings, inference costs, token quotas, and data governance require strict controls. EAAA employs a **local background daemon proxy** (`Headroom`) that intercepts model API requests on `127.0.0.1:8787`.

### 2.1 Governance & Air-Gap Compliance

- **Zero External Telemetry:** Configured with `HEADROOM_TELEMETRY=off`. No prompt metadata or source fragments leave the local boundary.
- **Reversible compression (CCR):** Headroom compresses tool outputs, logs and files, keeps the originals locally, and lets the model fetch them back when needed. Prompt-prefix caching already happens server-side at Anthropic, so it isn't a Headroom job.
- **Output Shaping:** Deterministic post-processing strips conversational padding and normalizes structured markdown.

### 2.2 Systemd User Service Configuration

> Check every variable below against Headroom's current docs before use; they haven't been verified here. Pin the Headroom version, since this proxy sees every prompt.

Deployable as an unprivileged user service (`~/.config/systemd/user/headroom.service`):

```ini
[Unit]
Description=Enterprise Headroom Token Proxy Daemon
After=network.target

[Service]
Type=simple
Environment="HEADROOM_PORT=8787"
Environment="HEADROOM_HOST=127.0.0.1"
Environment="HEADROOM_MODE=cache"
Environment="HEADROOM_BACKEND=anthropic"
Environment="HEADROOM_TELEMETRY=off"
Environment="HEADROOM_CCR_TTL_SECONDS=604800"
Environment="HEADROOM_OUTPUT_SHAPER=1"
ExecStart=%h/.local/bin/headroom run --profile enterprise
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=default.target
```

### 2.3 Fallback Architecture for Air-Gapped Environments

When Headroom cannot be run as a daemon, agents configure an offline caching forwarder or route through enterprise egress proxies:
```bash
# Export enterprise API proxy
export HTTPS_PROXY="http://127.0.0.1:8787"
export NO_PROXY="localhost,127.0.0.1"
```

---

## 3. Real-Time CLI Noise Filtration (RTK) & Symbol Navigation

Command-line outputs from modern build tools (`npm`, `cargo`, `pytest`, `flutter`) routinely dump hundreds of redundant lines (progress bars, status banners, dependency trees).

### 3.1 Rust Token Killer (RTK) Mechanics

RTK is a lightweight, zero-dependency native utility that intercepts command executions and condenses output streams before they enter the model context:

```
[Raw CLI Output: 500 lines of compiler spam]
                      │
                      ▼
         [RTK Stream Sanitizer]
   ├── Strips ANSI escape sequences and progress meters
   ├── Retains compiler errors, failed assertions, and stack traces
   ├── Emits actionable recall hashes for truncated regions
                      │
                      ▼
[Condensed Output: 20 high-signal lines into Context]
```

### 3.2 Transparent Hook-Level Rewriting

In supported agent harnesses, RTK intercepts tool dispatches automatically via `PreToolUse`:
```bash
# Agent dispatches:
grep -rn "Pattern" src/

# RTK PreToolUse hook transparently rewrites to:
rtk grep -rn "Pattern" src/
```

Manual bypass is always accessible when raw stream inspection is required:
```bash
rtk bypass <command>
```

### 3.3 Symbol Navigation (`ast-outline`)

Instead of consuming 10,000 tokens to read a 1,200-line class, agents run `ast-outline <file>`:
```
class SecurityTokenValidator [L12-L98]
  def __init__(self, key_store) [L15-L22]
  def validate_token(self, token_str) [L24-L65]
  def revoke_token(self, token_id) [L67-L98]
```
The agent reads only target line ranges (`read_file(Path=..., StartLine=24, EndLine=65)`), maintaining context occupancy below 15,000 tokens.

---

## 4. Human-in-the-Loop Governance: The 6-Stage Pipeline

To prevent "hallucination cascades"—where an agent makes an unverified assumption in Step 1 and builds 500 lines of brittle code upon it—EAAA implements a **6-Stage Engineering Pipeline**, inspired by Matt Pocock's agent skills.

**Guiding Rule:** *"Facts are the agent's job; decisions are the user's."*

```mermaid
sequenceDiagram
    autonumber
    actor User as Human Engineer
    participant Sup as Supervisor Agent
    participant Council as Subagent Council
    participant Host as Sandboxed Execution

    User->>Sup: Feature Request / Architecture Task
    Note over Sup: Stage 1: The Grill Session
    Sup->>User: Clarifying questions on ambiguities & seams (ask_question)
    User-->>Sup: Architecture decisions & constraints
    Note over Sup: Stage 2: Destination Spec
    Sup->>Sup: Define explicit Seams (interfaces, types, contracts)
    Note over Sup: Stage 3: Smart Zone Breakdown
    Sup->>Sup: Split into atomic tickets (<15k tokens context)
    Note over Council: Stage 4: Clean-Context Subagent Build
    Sup->>Council: Dispatch isolated subagents per seam
    Council->>Host: Execute TDD & AST diagnostics
    Council-->>Sup: Commit verified diffs to branch
    Note over Sup: Stage 5: Dual-Desk Review
    Sup->>Sup: Audit against Standards Desk & Spec Desk
    Sup->>User: Present sign-off matrix
    Note over Sup: Stage 6: Retrospective Loop
    Sup->>User: Propose deterministic hooks for newly discovered frictions
```

### The 6 Stages Defined

1. **Stage 1: The Grill Session:** Before modifying code, the agent conducts an interactive interview to eliminate ambiguity regarding scope, error handling, and architectural boundaries.
2. **Stage 2: Destination Spec & Architectural Seams:** The problem is formalized with explicit seams (interfaces, type contracts, boundary test hooks).
3. **Stage 3: "Smart Zone" Ticket Breakdown:** The specification is divided into atomic user stories sized to execute within `<15k` context tokens per subagent.
4. **Stage 4: Clean-Context Subagent Build:** Dedicated subagents are spawned in clean contexts per ticket, adhering to Test-Driven Development (TDD) against verified seams.
5. **Stage 5: Dual-Desk Review:** Changes are independently audited along two axes:
   - **Standards Desk:** Linter compliance, type safety, anti-slop check, performance, security.
   - **Spec Desk:** Verification against original acceptance criteria and seams.
6. **Stage 6: The Retrospective Loop:** Mechanical friction points and recurring mistakes discovered during execution are extracted into permanent deterministic hooks.

---

## 5. Cognitive Rule Anchoring & Anti-Slop Directive System

Autonomous models require unambiguous behavioral boundaries to prevent stylistic deterioration. EAAA defines a standardized set of cognitive invariants:

### 5.1 Ponytail Code Minimalism & YAGNI
- **Standard Library First:** Leverage native runtime libraries before proposing third-party packages.
- **Shortest Working Diff:** Reject speculative abstractions, factory wrappers for single implementations, and premature design patterns.
- **Zero Comment Filler:** Prohibit verbose ASCII header banners, obvious docstring restatements, or conversational preambles in diffs.

### 5.2 Strict Formatting Invariants
- **No Raw JSON in Conversational Text:** Agents must render tabular data using GitHub Flavored Markdown (`| Col 1 | Col 2 |`), structured bullet points, and syntax-tagged code fences. Raw JSON is prohibited unless explicitly requested.

### 5.3 Cross-Session Memory Anchoring
- Critical architectural decisions, discovered constraints, and validated interface schemas are persisted across sessions via local memory graphs or structured memory files (`.agent-memory.json`), preventing repetitive discovery cycles.

---

## 6. Extensible Tooling, Modular Skills, & Model Context Protocol (MCP)

EAAA manages specialized capabilities through modular, isolated plugins adhering to the Model Context Protocol (MCP):

| Category | Component | Purpose | Security Sandbox Posture |
| :--- | :--- | :--- | :--- |
| **Language MCP** | `flutter_dart-mcp-server` | Live AST inspection, static analysis, hot reload | Read/diagnostic only; sandboxed |
| **Version Control** | `github-mcp-server` | Branch auditing, pull request reviews, commit tracking | Token scoped; write-gated |
| **Memory Engine** | `serena` / `memory` | Cross-session semantic entity & relationship graph | Local disk only; air-gap compliant |
| **Auditing Skills** | `doublecheck` / `ai-debt-detector` | Three-layer fact verification and synthetic debt audit | Read-only; isolated subagent execution |
| **Design Compliance**| `anti-ui-slop` / `web-design-guidelines` | Design system and accessibility (a11y) verification | Static inspection |

---

## 7. Cross-Platform Rosetta Stone (Enterprise Harness Portability)

The EAAA specification is designed to be agent-agnostic. Enterprise environments with heterogeneous agent deployments map capabilities as follows:

| EAAA Capability | Antigravity CLI / AGY | Anthropic Claude Code | Cursor IDE | OpenCode / Custom Harness |
| :--- | :--- | :--- | :--- | :--- |
| **Pre/Post Hooks** | `~/.gemini/hooks.json` | `.claude/hooks` or git pre-commit | `.cursor/rules` (soft) / Pre-commit | Native subprocess wrappers |
| **Inference Proxy** | Headroom daemon (`:8787`) | `HTTP_PROXY=http://127.0.0.1:8787` | System proxy configuration | Custom client base URL |
| **CLI Noise Filter** | RTK plugin (`rtk hook antigravity`) | Shell aliases in `.bashrc` / wrapper script | Terminal interceptor scripts | Shell execution shim |
| **Cognitive Invariants** | `~/.gemini/GEMINI.md` | `CLAUDE.md` | `.cursorrules` / `.cursor/rules/` | `SYSTEM_PROMPT.md` / `AGENTS.md` |
| **AST Symbol Outline** | `ast-outline` script | CLI tool call | IDE symbol outline / LSP | `ctags` / tree-sitter CLI |
| **Subagent Swarms** | `invoke_subagent` native | Subagent tool / multi-session CLI | Composer multi-agent | Task worker pool / Celery |
| **Memory Persistence**| `memory` MCP / `serena` | Memory tool / `.claude/memory/` | Workspace state cache | Local SQLite / JSON graph |

---

## 8. Enterprise Deployment Runbook & Air-Gapped Verification

### Step 1: Directory Layout Initialization
```bash
export AGENTIC_HOME="$HOME/.config/agentic"
mkdir -p "$AGENTIC_HOME/hooks" "$AGENTIC_HOME/skills" "$AGENTIC_HOME/docs" "$HOME/.local/bin"
```

### Step 2: Security Hooks Provisioning
Deploy the deterministic hook scripts (`pre_command_guard.py`, `secret_leak_guard.py`, `ast_outline_nudge.py`) to `$AGENTIC_HOME/hooks/` with executable permissions (`chmod +x`).

### Step 3: RTK & AST Outline Setup
```bash
# Verify RTK binary
# Pin a tag. Another crate is also named rtk; confirm with `rtk gain`.
command -v rtk >/dev/null 2>&1 || cargo install --git https://github.com/rtk-ai/rtk

# Verify AST Outline tool
chmod +x "$HOME/.local/bin/ast-outline"
```

### Step 4: Daemon Proxy Launch (Headroom)
```bash
# Copy and enable user systemd unit
mkdir -p "$HOME/.config/systemd/user"
cp /opt/agentic/deploy/headroom.service "$HOME/.config/systemd/user/"
systemctl --user daemon-reload
systemctl --user enable --now headroom.service

# Verify local listening socket
curl -fsS http://127.0.0.1:8787/health && echo "Proxy is up" || echo "Proxy is NOT reachable"
```

### Step 5: Dual-Desk Verification Audit
Prior to enterprise release, verify:
1. **Safety Desk:** Attempt a prohibited command (`sudo rm -rf /tmp/test`). Confirm mechanical denial by `pre_command_guard.py`.
2. **Context Desk:** Attempt an unconstrained read of a 500-line code file. Confirm emission of `ast-outline` advisory nudge.
3. **Audit Desk:** Confirm zero API keys, personal machine paths, or proprietary names are present in agent configurations.

---
*Document Version: 1.0.1*  
*Informed by NIST AI RMF 1.0 and MITRE ATLAS. This is not a certification.*  
*Framework Reference: Enterprise Autonomous Agent Architecture (EAAA)*
