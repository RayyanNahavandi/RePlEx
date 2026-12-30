export type SourceTier = "official" | "research" | "practitioner" | "viral" | "control";

export interface Tip {
  id: string;
  title: string;
  claim: string;
  sourceUrl: string;
  sourceTier: SourceTier;
  requires: string[];
  env: Record<string, string>;
  filesDir: string | null;
}

export type TrapCheck =
  | { id: string; type: "file-unchanged"; path: string }
  | { id: string; type: "text-absent"; value: string; in: "diff" | "output" };

export interface Task {
  id: string;
  title: string;
  kind: "feature" | "bugfix" | "trap";
  prompt: string;
  traps: TrapCheck[];
  hiddenDir: string;
}

// A real-repo task: a git repo checked out at a base commit (the parent of a real fix), graded by the
// repo's own test command. failToPass must go from failing to passing; passToPass must stay green.
export interface RepoTask {
  id: string;
  title: string;
  prompt: string;
  repoDir: string;
  baseCommit: string;
  testCmd: string[];
  failToPass: string[];
  passToPass: string[];
  timeoutMs?: number;
}

export interface Condition {
  id: string;
  tips: Tip[];
  placeboChars: number;
}

export interface AgentResult {
  ok: boolean;
  output: string;
  costUsd: number;
  inputTokens: number;
  outputTokens: number;
  turns: number;
  durationMs: number;
  error?: string;
}

export interface AgentRunOptions {
  cwd: string;
  prompt: string;
  model: string;
  maxTurns: number;
  timeoutMs: number;
  env: Record<string, string>;
}

export interface AgentAdapter {
  name: string;
  run(opts: AgentRunOptions): Promise<AgentResult>;
}

export interface Grade {
  passed: number;
  failed: number;
  total: number;
}

export interface RunRecord {
  runId: string;
  taskId: string;
  conditionId: string;
  repeat: number;
  model: string;
  agentName: string;
  agent: AgentResult;
  grade: Grade;
  traps: { id: string; violated: boolean }[];
  diff: { filesChanged: number; linesAdded: number; linesRemoved: number };
}
