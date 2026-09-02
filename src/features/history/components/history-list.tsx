import { History, Send } from "lucide-react";
import { Link } from "react-router-dom";
import type { HistoryEntry } from "../types";
import { HistoryItem } from "./history-item";

type HistoryListProps = {
  entries: HistoryEntry[];
  onDelete: (id: string) => void;
  onToggleStar: (id: string) => void;
};

function groupEntriesByDate(entries: HistoryEntry[]): Record<string, HistoryEntry[]> {
  const groups: Record<string, HistoryEntry[]> = {
    Today: [],
    Yesterday: [],
    "Last 7 Days": [],
    Older: [],
  };

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 24 * 60 * 60 * 1000;
  const lastWeekStart = todayStart - 7 * 24 * 60 * 60 * 1000;

  for (const entry of entries) {
    const t = entry.timestamp;
    if (t >= todayStart) {
      groups["Today"].push(entry);
    } else if (t >= yesterdayStart) {
      groups["Yesterday"].push(entry);
    } else if (t >= lastWeekStart) {
      groups["Last 7 Days"].push(entry);
    } else {
      groups["Older"].push(entry);
    }
  }

  return groups;
}

export function HistoryList({ entries, onDelete, onToggleStar }: HistoryListProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground mb-3">
          <History className="size-6 opacity-60" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">No request history</h3>
        <p className="mt-1 text-xs text-muted-foreground max-w-sm">
          Any API requests you execute in the Request Builder will be automatically logged and organized here.
        </p>
        <Link
          to="/request"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2 text-xs font-semibold text-background hover:opacity-90 transition-opacity"
        >
          <Send className="size-3.5" />
          <span>Go to Request Builder</span>
        </Link>
      </div>
    );
  }

  const grouped = groupEntriesByDate(entries);

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([groupTitle, items]) => {
        if (items.length === 0) return null;

        return (
          <div key={groupTitle} className="space-y-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
              {groupTitle} ({items.length})
            </h3>

            <div className="space-y-2">
              {items.map((entry) => (
                <HistoryItem
                  key={entry.id}
                  entry={entry}
                  onDelete={onDelete}
                  onToggleStar={onToggleStar}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
