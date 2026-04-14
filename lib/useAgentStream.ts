"use client";

import { useCallback, useRef, useState } from "react";
import {
  GuardrailInfo,
  HitlAction,
  HitlPayload,
  TableResult,
  TimelineStep,
} from "../app/types";
import { askStream, resumeStream, SseFrame } from "./sseClient";

export type Phase = "idle" | "running" | "streaming" | "done" | "hitl" | "error";

interface AgentState {
  phase: Phase;
  threadId: string | null;
  steps: TimelineStep[];
  sql: string;
  generationCount: number;
  guardrail: GuardrailInfo;
  table: TableResult | null;
  answer: string;
  confidence: number;
  retryCount: number;
  hitl: HitlPayload | null;
  error: string | null;
}

const EMPTY_GUARDRAIL: GuardrailInfo = {
  validatorOk: null,
  costOk: null,
  riskFlags: [],
  reason: "",
};

const INITIAL: AgentState = {
  phase: "idle",
  threadId: null,
  steps: [],
  sql: "",
  generationCount: 0,
  guardrail: EMPTY_GUARDRAIL,
  table: null,
  answer: "",
  confidence: 0,
  retryCount: 0,
  hitl: null,
  error: null,
};

// ---------------------------------------------------------------------------
//  Hook
// ---------------------------------------------------------------------------
export function useAgentStream() {
  const [state, setState] = useState<AgentState>(INITIAL);
  const abortRef = useRef<AbortController | null>(null);

  const handleFrame = useCallback((frame: SseFrame) => {
    const d = (frame.data || {}) as Record<string, unknown>;

    setState((prev) => {
      switch (frame.event) {
        case "thread":
          return { ...prev, threadId: String(d.thread_id || "") };

        case "route":
          return pushStep(prev, {
            id: stepId(),
            kind: "route",
            label: `Routed to ${String(d.route)}`,
            status: "done",
            detail: (d.reason as string) || undefined,
          });

        case "schema": {
          const tables = (d.selected_tables as string[] | undefined) ?? [];
          return pushStep(prev, {
            id: stepId(),
            kind: "schema",
            label: "Selected tables",
            status: "done",
            detail: tables.join(", ") || undefined,
          });
        }

        case "sql":
          return {
            ...pushStep(prev, {
              id: stepId(),
              kind: "sql",
              label: "Generated SQL",
              status: "done",
              detail: `generation ${d.generation_count}`,
            }),
            sql: String(d.sql || ""),
            generationCount: Number(d.generation_count ?? 0),
          };

        case "guardrail":
          return {
            ...pushStep(prev, {
              id: stepId(),
              kind: "guardrail",
              label:
                d.validator_ok === false
                  ? "Validator rejected SQL"
                  : d.cost_ok === false
                  ? "Cost guardrail flagged query"
                  : "Guardrails passed",
              status:
                d.validator_ok === false || d.cost_ok === false ? "error" : "done",
              detail: (d.reason as string) || undefined,
            }),
            guardrail: {
              validatorOk: toBool(d.validator_ok),
              costOk: toBool(d.cost_ok),
              riskFlags: (d.risk_flags as string[]) ?? [],
              reason: (d.reason as string) || "",
            },
          };

        case "rows": {
          const columns = (d.columns as string[]) ?? [];
          const rows =
            (d.rows as Record<string, unknown>[] | undefined) ?? [];
          const rowCount = Number(d.row_count ?? rows.length);
          return {
            ...pushStep(prev, {
              id: stepId(),
              kind: "rows",
              label: `Returned ${rowCount.toLocaleString()} row${
                rowCount === 1 ? "" : "s"
              }`,
              status: "done",
            }),
            table: { columns, rows, rowCount },
          };
        }

        case "exec_error":
          return pushStep(prev, {
            id: stepId(),
            kind: "executing",
            label: "Execution error",
            status: "error",
            detail: String(d.error || ""),
          });

        case "retry":
          return {
            ...pushStep(prev, {
              id: stepId(),
              kind: "retry",
              label: `Self-correction (retry ${d.retry_count})`,
              status: "done",
              detail: (d.hint as string) || undefined,
            }),
            retryCount: Number(d.retry_count ?? prev.retryCount),
          };

        case "answer_delta":
          return {
            ...prev,
            phase: "streaming",
            answer: prev.answer + String(d.text || ""),
          };

        case "needs_approval":
          return {
            ...prev,
            phase: "hitl",
            hitl: {
              sql: String(d.sql || ""),
              riskFlags: (d.risk_flags as string[]) ?? [],
              costReason: (d.cost_reason as string) || "",
              estimatedRows: Number(d.estimated_rows ?? 0),
              executionError: (d.execution_error as string | null) ?? null,
            },
          };

        case "done":
          return {
            ...prev,
            phase: "done",
            confidence: Number(d.confidence ?? 0),
          };

        case "error":
          return {
            ...prev,
            phase: "error",
            error: String(d.message || "unknown error"),
          };

        case "rag":
          return {
            ...prev,
            phase: "done",
            answer: String(d.answer || ""),
          };

        default:
          return prev;
      }
    });
  }, []);

  const ask = useCallback(
    async (question: string) => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setState({ ...INITIAL, phase: "running" });
      try {
        await askStream(question, undefined, handleFrame, ctrl.signal);
      } catch (err) {
        if (ctrl.signal.aborted) return;
        setState((p) => ({
          ...p,
          phase: "error",
          error: err instanceof Error ? err.message : String(err),
        }));
      }
    },
    [handleFrame],
  );

  const resume = useCallback(
    async (decision: HitlAction) => {
      const { threadId } = stateRefGet();
      if (!threadId) return;
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setState((p) => ({ ...p, phase: "running", hitl: null }));
      try {
        await resumeStream(threadId, decision, handleFrame, ctrl.signal);
      } catch (err) {
        if (ctrl.signal.aborted) return;
        setState((p) => ({
          ...p,
          phase: "error",
          error: err instanceof Error ? err.message : String(err),
        }));
      }
    },
    [handleFrame],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setState((p) => ({ ...p, phase: "idle" }));
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState(INITIAL);
  }, []);

  // Lightweight ref trick so `resume` can read the current threadId without
  // blowing up the dependency array.
  const stateRef = useRef(state);
  stateRef.current = state;
  function stateRefGet() {
    return stateRef.current;
  }

  return { state, ask, resume, cancel, reset };
}

// ---------------------------------------------------------------------------
//  helpers
// ---------------------------------------------------------------------------
let _seq = 0;
function stepId(): string {
  _seq += 1;
  return `step-${_seq}`;
}

function pushStep(prev: AgentState, step: TimelineStep): AgentState {
  return { ...prev, steps: [...prev.steps, step] };
}

function toBool(v: unknown): boolean | null {
  if (v === true || v === false) return v;
  return null;
}
