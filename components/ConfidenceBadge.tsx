interface Props {
  confidence: number;
  retryCount?: number;
  generationCount?: number;
}

export function ConfidenceBadge({
  confidence,
  retryCount,
  generationCount,
}: Props) {
  const pct = Math.round(confidence * 100);
  const color =
    confidence >= 0.8
      ? "text-green-700 dark:text-green-400"
      : confidence >= 0.5
      ? "text-amber-700 dark:text-amber-400"
      : "text-red-700 dark:text-red-400";

  return (
    <div className="flex gap-3 text-xs text-black/60 dark:text-white/60">
      <span>
        confidence <span className={`font-medium ${color}`}>{pct}%</span>
      </span>
      {typeof retryCount === "number" && <span>retries: {retryCount}</span>}
      {typeof generationCount === "number" && (
        <span>generations: {generationCount}</span>
      )}
    </div>
  );
}
