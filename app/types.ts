export type StepStatus = "pending" | "active" | "done" | "error";

export type StepKind =
  | "route"
  | "schema"
  | "sql"
  | "guardrail"
  | "executing"
  | "rows"
  | "retry";

export interface TimelineStep {
  id: string;
  kind: StepKind;
  label: string;
  status: StepStatus;
  detail?: string;
}

export interface GuardrailInfo {
  validatorOk: boolean | null;
  costOk: boolean | null;
  riskFlags: string[];
  reason?: string;
}

export interface HitlPayload {
  sql: string;
  riskFlags: string[];
  costReason?: string;
  estimatedRows?: number;
  executionError?: string | null;
}

export type HitlAction =
  | { action: "approve" }
  | { action: "edit"; edited_sql: string }
  | { action: "hint"; hint: string }
  | { action: "abort"; reason?: string };

export interface TableResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
}
