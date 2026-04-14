import { GuardrailInfo } from "../app/types";

interface Props {
  info: GuardrailInfo;
}

function Pill({ ok, label }: { ok: boolean | null; label: string }) {
  if (ok === null) return null;
  const color = ok
    ? "bg-green-500/15 text-green-700 dark:text-green-400"
    : "bg-red-500/15 text-red-700 dark:text-red-400";
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${color}`}>
      {label}: {ok ? "ok" : "fail"}
    </span>
  );
}

export function GuardrailBadge({ info }: Props) {
  const { validatorOk, costOk, riskFlags, reason } = info;
  const hasAny =
    validatorOk !== null || costOk !== null || riskFlags.length > 0;
  if (!hasAny) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-2">
        <Pill ok={validatorOk} label="validator" />
        <Pill ok={costOk} label="cost" />
        {riskFlags.map((flag) => (
          <span
            key={flag}
            className="px-2 py-0.5 rounded text-xs font-medium bg-amber-500/15 text-amber-700 dark:text-amber-400"
          >
            {flag}
          </span>
        ))}
      </div>
      {reason && (
        <p className="text-xs text-black/60 dark:text-white/60">{reason}</p>
      )}
    </div>
  );
}
