"use client";

import { useState } from "react";

interface Props {
  sql: string;
  generationCount?: number;
}

export function SqlBlock({ sql, generationCount }: Props) {
  const [copied, setCopied] = useState(false);

  if (!sql) return null;

  const copy = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04]">
      <div className="flex items-center justify-between px-3 py-2 border-b border-black/10 dark:border-white/10 text-xs">
        <span className="font-medium uppercase tracking-wider text-black/60 dark:text-white/60">
          SQL
          {typeof generationCount === "number" && (
            <span className="ml-2 font-normal normal-case tracking-normal">
              generation {generationCount}
            </span>
          )}
        </span>
        <button
          onClick={copy}
          className="text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white"
        >
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-3 py-2 text-xs font-mono whitespace-pre">
        <code>{sql}</code>
      </pre>
    </div>
  );
}
