"use client";

import { QuestionInput } from "../components/QuestionInput";
import { ProgressTimeline } from "../components/ProgressTimeline";
import { SqlBlock } from "../components/SqlBlock";
import { GuardrailBadge } from "../components/GuardrailBadge";
import { ResultTable } from "../components/ResultTable";
import { StreamingAnswer } from "../components/StreamingAnswer";
import { HitlModal } from "../components/HitlModal";
import { ConfidenceBadge } from "../components/ConfidenceBadge";
import { ErrorBanner } from "../components/ErrorBanner";
import { useAgentStream } from "../lib/useAgentStream";

export default function Home() {
  const { state, ask, resume, reset } = useAgentStream();
  const busy = state.phase === "running" || state.phase === "streaming";

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 text-black dark:text-white">
      <div className="mx-auto max-w-3xl px-6 py-10 flex flex-col gap-6">
        <header className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">SQL Agent</h1>
          <div className="flex items-center gap-3 text-xs text-black/50 dark:text-white/50">
            {state.threadId && <span className="font-mono">{state.threadId}</span>}
            {state.phase !== "idle" && (
              <button
                onClick={reset}
                className="px-2 py-1 rounded bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20"
              >
                new question
              </button>
            )}
          </div>
        </header>

        <QuestionInput onSubmit={ask} disabled={busy} />

        {state.error && (
          <ErrorBanner message={state.error} onDismiss={reset} />
        )}

        {state.steps.length > 0 && (
          <section className="flex flex-col gap-4">
            <ProgressTimeline steps={state.steps} />

            {state.sql && (
              <SqlBlock
                sql={state.sql}
                generationCount={state.generationCount}
              />
            )}

            <GuardrailBadge info={state.guardrail} />

            {state.table && <ResultTable result={state.table} />}

            {(state.answer || state.phase === "streaming") && (
              <StreamingAnswer
                text={state.answer}
                isStreaming={state.phase === "streaming"}
              />
            )}

            {state.phase === "done" && (
              <ConfidenceBadge
                confidence={state.confidence}
                retryCount={state.retryCount}
                generationCount={state.generationCount}
              />
            )}
          </section>
        )}

        {state.phase === "hitl" && state.hitl && (
          <HitlModal
            payload={state.hitl}
            onDecision={resume}
          />
        )}
      </div>
    </div>
  );
}
