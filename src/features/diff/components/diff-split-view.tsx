import type { DiffChange } from "../types";

type DiffSplitViewProps = {
  changes: DiffChange[];
  leftTitle: string;
  rightTitle: string;
};

export function DiffSplitView({
  changes,
  leftTitle,
  rightTitle,
}: DiffSplitViewProps) {
  if (changes.length === 0) {
    return (
      <div className="py-16 text-center text-xs text-muted-foreground border border-border rounded-xl bg-background">
        Enter or upload text on both sides to compare.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-background shadow-2xs overflow-hidden">
      {/* Split Table Headers */}
      <div className="grid grid-cols-2 border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground">
        <div className="px-4 py-2 flex items-center gap-2 border-r border-border">
          <span className="size-2 rounded-full bg-rose-500" />
          <span className="truncate text-foreground">{leftTitle || "Original"}</span>
        </div>
        <div className="px-4 py-2 flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />
          <span className="truncate text-foreground">{rightTitle || "Modified"}</span>
        </div>
      </div>

      {/* Synchronized Split Rows */}
      <div className="divide-y divide-border/60 overflow-x-auto text-xs font-mono">
        {changes.map((change, index) => {
          const isUnchanged = change.type === "unchanged";
          const isAdded = change.type === "added";
          const isRemoved = change.type === "removed";
          const isModified = change.type === "modified";

          return (
            <div key={index} className="grid grid-cols-2 group hover:bg-muted/10">
              {/* Left Column (Original) */}
              <div
                className={`flex items-start border-r border-border px-2 py-0.5 min-w-0 ${
                  isRemoved || isModified
                    ? "bg-rose-500/10 text-rose-800 dark:text-rose-300"
                    : isAdded
                      ? "bg-muted/20 opacity-40 select-none"
                      : "text-foreground"
                }`}
              >
                <span className="w-8 text-right pr-2 text-[10px] text-muted-foreground select-none shrink-0 opacity-60">
                  {change.leftLineNumber ?? ""}
                </span>
                <span className="w-4 text-center text-rose-500 select-none shrink-0 font-bold">
                  {isRemoved || isModified ? "-" : ""}
                </span>
                <pre className="flex-1 whitespace-pre-wrap break-all font-mono text-[11px] leading-5">
                  {change.leftContent ?? ""}
                </pre>
              </div>

              {/* Right Column (Modified) */}
              <div
                className={`flex items-start px-2 py-0.5 min-w-0 ${
                  isAdded || isModified
                    ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                    : isRemoved
                      ? "bg-muted/20 opacity-40 select-none"
                      : "text-foreground"
                }`}
              >
                <span className="w-8 text-right pr-2 text-[10px] text-muted-foreground select-none shrink-0 opacity-60">
                  {change.rightLineNumber ?? ""}
                </span>
                <span className="w-4 text-center text-emerald-500 select-none shrink-0 font-bold">
                  {isAdded || isModified ? "+" : ""}
                </span>
                <pre className="flex-1 whitespace-pre-wrap break-all font-mono text-[11px] leading-5">
                  {change.rightContent ?? (isUnchanged ? change.leftContent : "")}
                </pre>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
