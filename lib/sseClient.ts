/**
 * Minimal SSE-over-POST client.
 *
 * The browser's built-in ``EventSource`` only does GET, so we parse the
 * ``text/event-stream`` format ourselves from a ``fetch`` stream.
 *
 * Wire format:
 *     event: <type>\n
 *     data: <json>\n
 *     \n                      ← blank line terminates one frame
 */

import { HitlAction } from "../app/types";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:8000";

export interface SseFrame {
  event: string;
  data: unknown;
}

export type OnFrame = (frame: SseFrame) => void;

async function postAndStream(
  path: string,
  body: unknown,
  onFrame: OnFrame,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;

    // Frames are separated by a blank line. Support both \n\n and \r\n\r\n.
    let idx: number;
    while ((idx = findFrameBoundary(buffer)) !== -1) {
      const rawFrame = buffer.slice(0, idx);
      buffer = buffer.slice(idx + (buffer[idx] === "\r" ? 4 : 2));
      const frame = parseFrame(rawFrame);
      if (frame) onFrame(frame);
    }
  }
}

function findFrameBoundary(buf: string): number {
  const a = buf.indexOf("\n\n");
  const b = buf.indexOf("\r\n\r\n");
  if (a === -1) return b;
  if (b === -1) return a;
  return Math.min(a, b);
}

function parseFrame(raw: string): SseFrame | null {
  let event = "message";
  const dataLines: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (line.startsWith(":")) continue; // comment
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
  }
  if (dataLines.length === 0) return null;
  const dataStr = dataLines.join("\n");
  try {
    return { event, data: JSON.parse(dataStr) };
  } catch {
    return { event, data: dataStr };
  }
}

// ---------------------------------------------------------------------------
//  Typed wrappers matching the backend endpoints
// ---------------------------------------------------------------------------
export function askStream(
  question: string,
  threadId: string | undefined,
  onFrame: OnFrame,
  signal?: AbortSignal,
): Promise<void> {
  return postAndStream(
    "/ask",
    { question, thread_id: threadId },
    onFrame,
    signal,
  );
}

export function resumeStream(
  threadId: string,
  decision: HitlAction,
  onFrame: OnFrame,
  signal?: AbortSignal,
): Promise<void> {
  const body: Record<string, unknown> = {
    thread_id: threadId,
    action: decision.action,
  };
  if (decision.action === "edit") body.edited_sql = decision.edited_sql;
  if (decision.action === "hint") body.hint = decision.hint;
  if (decision.action === "abort" && decision.reason) body.reason = decision.reason;

  return postAndStream("/resume", body, onFrame, signal);
}
