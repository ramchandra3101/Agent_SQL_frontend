import { TimelineStep, StepStatus } from "../app/types";

interface Props {
  steps: TimelineStep[];
}

const DOT: Record<StepStatus, string> = {
  pending: "bg-black/20 dark:bg-white/20",
  active: "bg-blue-500 animate-pulse",
  done: "bg-green-500",
  error: "bg-red-500",
};

export function ProgressTimeline({ steps }: Props) {
  if (steps.length === 0) return null;

  return (
    <ol className="flex flex-col gap-3">
      {steps.map((s, i) => (
        <li key={s.id} className="flex gap-3 items-start">
          <div className="flex flex-col items-center">
            <span className={`w-3 h-3 rounded-full ${DOT[s.status]}`} />
            {i < steps.length - 1 && (
              <span className="w-px flex-1 bg-black/10 dark:bg-white/10 min-h-4 mt-1" />
            )}
          </div>
          <div className="flex-1 pb-2">
            <div className="text-sm font-medium">{s.label}</div>
            {s.detail && (
              <div className="text-xs text-black/60 dark:text-white/60 mt-0.5 font-mono break-all">
                {s.detail}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
