import { TableResult } from "../app/types";

interface Props {
  result: TableResult;
  maxRows?: number;
}

export function ResultTable({ result, maxRows = 100 }: Props) {
  const { columns, rows, rowCount } = result;
  if (columns.length === 0) return null;

  const shown = rows.slice(0, maxRows);

  return (
    <div className="rounded-lg border border-black/10 dark:border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-black/10 dark:border-white/10 text-xs text-black/60 dark:text-white/60">
        <span>
          {rowCount.toLocaleString()} row{rowCount === 1 ? "" : "s"}
        </span>
        {rows.length > maxRows && (
          <span>showing first {maxRows.toLocaleString()}</span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-xs">
          <thead className="bg-black/[0.03] dark:bg-white/[0.04]">
            <tr>
              {columns.map((c) => (
                <th
                  key={c}
                  className="px-3 py-2 text-left font-medium uppercase tracking-wider text-black/70 dark:text-white/70"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, i) => (
              <tr
                key={i}
                className="border-t border-black/5 dark:border-white/5"
              >
                {columns.map((c) => (
                  <td key={c} className="px-3 py-2 font-mono">
                    {formatCell(row[c])}
                  </td>
                ))}
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-3 py-6 text-center text-black/50 dark:text-white/50"
                >
                  no rows
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatCell(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
