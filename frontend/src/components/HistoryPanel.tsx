import { History, Trash2, X } from "lucide-react";
import type { ResearchHistoryEntry } from "../utils/history";
import { formatTimestamp } from "../utils/format";

interface HistoryPanelProps {
  open: boolean;
  entries: ResearchHistoryEntry[];
  onClose: () => void;
  onSelect: (entry: ResearchHistoryEntry) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export function HistoryPanel({
  open,
  entries,
  onClose,
  onSelect,
  onDelete,
  onClear,
}: HistoryPanelProps) {
  if (!open) return null;

  return (
    <section
      aria-label="Saved Research History"
      className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-zinc-700" />
          <h2 className="text-sm font-semibold text-zinc-900">
            Saved Research &amp; Paper Portfolio History ({entries.length})
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-rose-700"
            >
              Clear all
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history"
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="text-xs text-zinc-500">
          No saved runs yet. Run an analysis to save forecasts and paper portfolio snapshots locally.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-start justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 text-xs transition hover:border-zinc-300"
            >
              <button
                type="button"
                onClick={() => onSelect(entry)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-zinc-900">{entry.ticker}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      entry.direction === "OUTPERFORM"
                        ? "bg-emerald-100 text-emerald-800"
                        : entry.direction === "UNDERPERFORM"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-zinc-200 text-zinc-800"
                    }`}
                  >
                    {entry.direction} {entry.probabilityPct}%
                  </span>
                </div>
                <p className="mt-0.5 truncate text-zinc-600">{entry.companyName}</p>
                <p className="mt-1 text-[11px] text-zinc-500">
                  {entry.timeframeWeeks}W • {entry.riskProfile} • {entry.allocatedPct.toFixed(0)}% allocated
                </p>
                <p className="mt-0.5 text-[10px] text-zinc-400">
                  {formatTimestamp(entry.savedAt)}
                </p>
              </button>
              <button
                type="button"
                onClick={() => onDelete(entry.id)}
                aria-label={`Delete ${entry.ticker} history entry`}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
