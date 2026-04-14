"use client";

import { useState } from "react";
import { HitlAction, HitlPayload } from "../app/types";

interface Props {
  payload: HitlPayload;
  onDecision: (decision: HitlAction) => void;
  onClose?: () => void;
}

type Tab = "approve" | "edit" | "hint" | "abort";

export function HitlModal({ payload, onDecision, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("approve");
  const [editedSql, setEditedSql] = useState(payload.sql);
  const [hint, setHint] = useState("");
  const [reason, setReason] = useState("");

  const submit = () => {
    if (tab === "approve") onDecision({ action: "approve" });
    else if (tab === "edit") onDecision({ action: "edit", edited_sql: editedSql });
    else if (tab === "hint") onDecision({ action: "hint", hint });
    else onDecision({ action: "abort", reason: reason || undefined });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 shadow-xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Human approval required</h2>
          {onClose && (
            <button
              onClick={onClose}
              className="text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white text-sm"
            >
              ✕
            </button>
          )}
        </div>

        {/* Context */}
        <div className="px-5 py-3 border-b border-black/10 dark:border-white/10 space-y-2">
          {payload.riskFlags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {payload.riskFlags.map((f) => (
                <span
                  key={f}
                  className="px-2 py-0.5 rounded text-xs bg-amber-500/15 text-amber-700 dark:text-amber-400 font-medium"
                >
                  {f}
                </span>
              ))}
            </div>
          )}
          {payload.costReason && (
            <p className="text-xs text-black/70 dark:text-white/70">
              <span className="font-medium">Reason:</span> {payload.costReason}
            </p>
          )}
          {typeof payload.estimatedRows === "number" &&
            payload.estimatedRows > 0 && (
              <p className="text-xs text-black/70 dark:text-white/70">
                <span className="font-medium">Est. rows:</span>{" "}
                {payload.estimatedRows.toLocaleString()}
              </p>
            )}
          {payload.executionError && (
            <p className="text-xs text-red-600 dark:text-red-400">
              <span className="font-medium">Last error:</span>{" "}
              {payload.executionError}
            </p>
          )}
          <pre className="mt-2 overflow-x-auto text-xs font-mono bg-black/[0.04] dark:bg-white/[0.04] rounded p-2 whitespace-pre">
            <code>{payload.sql}</code>
          </pre>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-black/10 dark:border-white/10">
          {(["approve", "edit", "hint", "abort"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 px-3 py-2 text-xs font-medium uppercase tracking-wider transition ${
                tab === t
                  ? "bg-black/[0.05] dark:bg-white/[0.06] text-black dark:text-white"
                  : "text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Body per tab */}
        <div className="px-5 py-4 flex-1 overflow-y-auto">
          {tab === "approve" && (
            <p className="text-sm text-black/70 dark:text-white/70">
              Run the SQL above as-is.
            </p>
          )}
          {tab === "edit" && (
            <textarea
              value={editedSql}
              onChange={(e) => setEditedSql(e.target.value)}
              rows={6}
              className="w-full rounded border border-black/10 dark:border-white/10 bg-white dark:bg-black/30 px-3 py-2 text-xs font-mono outline-none focus:border-black/30 dark:focus:border-white/30"
            />
          )}
          {tab === "hint" && (
            <textarea
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              rows={3}
              placeholder="Give the generator a hint (e.g. join on customer_id)…"
              className="w-full rounded border border-black/10 dark:border-white/10 bg-white dark:bg-black/30 px-3 py-2 text-sm outline-none focus:border-black/30 dark:focus:border-white/30"
            />
          )}
          {tab === "abort" && (
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason (optional)"
              className="w-full rounded border border-black/10 dark:border-white/10 bg-white dark:bg-black/30 px-3 py-2 text-sm outline-none focus:border-black/30 dark:focus:border-white/30"
            />
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-black/10 dark:border-white/10 flex justify-end">
          <button
            onClick={submit}
            disabled={
              (tab === "edit" && !editedSql.trim()) ||
              (tab === "hint" && !hint.trim())
            }
            className="rounded-md bg-black text-white dark:bg-white dark:text-black px-4 py-1.5 text-sm font-medium disabled:opacity-40"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
