interface Props {
  text: string;
  isStreaming: boolean;
}

export function StreamingAnswer({ text, isStreaming }: Props) {
  if (!text && !isStreaming) return null;

  return (
    <div className="rounded-lg border border-green-500/30 bg-green-500/[0.04] px-4 py-3">
      <div className="text-xs font-medium uppercase tracking-wider text-green-700 dark:text-green-400 mb-1.5">
        Answer
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-wrap">
        {text}
        {isStreaming && (
          <span className="inline-block w-2 h-4 -mb-0.5 ml-0.5 bg-green-500 animate-pulse align-middle" />
        )}
      </p>
    </div>
  );
}
