interface Props {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: Props) {
  return (
    <div className="rounded-lg border border-red-500/30 bg-red-500/[0.06] px-4 py-3 flex items-start gap-3">
      <div className="flex-1">
        <div className="text-xs font-medium uppercase tracking-wider text-red-700 dark:text-red-400 mb-1">
          Error
        </div>
        <p className="text-sm text-red-900 dark:text-red-200">{message}</p>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-red-700 dark:text-red-400 hover:opacity-70"
        >
          ✕
        </button>
      )}
    </div>
  );
}
