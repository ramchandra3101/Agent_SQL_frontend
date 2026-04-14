"use client";

import { useState, KeyboardEvent } from "react";

interface Props {
  onSubmit: (question: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function QuestionInput({
  onSubmit,
  disabled = false,
  placeholder = "Ask a question about your data…",
}: Props) {
  const [value, setValue] = useState("");

  const submit = () => {
    const q = value.trim();
    if (!q || disabled) return;
    onSubmit(q);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        rows={3}
        className="w-full resize-none rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-black/30 px-4 py-3 text-sm outline-none focus:border-black/30 dark:focus:border-white/30 disabled:opacity-50"
      />
      <div className="flex items-center justify-between text-xs text-black/50 dark:text-white/50">
        <span>⌘/Ctrl + Enter to send</span>
        <button
          onClick={submit}
          disabled={disabled || !value.trim()}
          className="rounded-md bg-black text-white dark:bg-white dark:text-black px-4 py-1.5 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Ask
        </button>
      </div>
    </div>
  );
}
