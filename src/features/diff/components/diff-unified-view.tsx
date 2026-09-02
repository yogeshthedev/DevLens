import type { DiffChange } from "../types";

type DiffUnifiedViewProps = {
  changes: DiffChange[];
};

export function DiffUnifiedView({ changes }: DiffUnifiedViewProps) {
  if (changes.length === 0) {
    return (
      <div className="py-16 text-center text-xs text-muted-foreground border border-border rounded-xl bg-background">
        Enter or upload text on both sides to compare.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-background shadow-2xs overflow-hidden">
      <div className="divide-y divide-border/40 overflow-x-auto text-xs font-mono">
        {changes.map((change, idx) => {
          if (change.type === "modified") {
            return (
              <div key={idx}>
                {/* Removed line */}
                <div className="flex items-start px-2 py-0.5 bg-rose-500/10 text-rose-800 dark:text-rose-300">
                  <span className="w-9 text-right pr-2 text-[10px] text-muted-foreground select-none shrink-0 opacity-60">
                    {change.leftLineNumber}
                  </span>
                  <span className="w-9 text-right pr-2 text-[10px] text-muted-foreground select-none shrink-0 opacity-30">
                    -
                  </span>
                  <span className="w-5 text-center text-rose-500 select-none shrink-0 font-bold">
                    -
                  </span>
                  <pre className="flex-1 whitespace-pre-wrap break-all font-mono text-[11px] leading-5">
                    {change.leftContent}
                  </pre>
                </div>
                {/* Added line */}
                <div className="flex items-start px-2 py-0.5 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                  <span className="w-9 text-right pr-2 text-[10px] text-muted-foreground select-none shrink-0 opacity-30">
                    -
                  </span>
                  <span className="w-9 text-right pr-2 text-[10px] text-muted-foreground select-none shrink-0 opacity-60">
                    {change.rightLineNumber}
                  </span>
                  <span className="w-5 text-center text-emerald-500 select-none shrink-0 font-bold">
                    +
                  </span>
                  <pre className="flex-1 whitespace-pre-wrap break-all font-mono text-[11px] leading-5">
                    {change.rightContent}
                  </pre>
                </div>
              </div>
            );
          }

          const isAdded = change.type === "added";
          const isRemoved = change.type === "removed";

          return (
            <div
              key={idx}
              className={`flex items-start px-2 py-0.5 transition-colors ${
                isAdded
                  ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                  : isRemoved
                    ? "bg-rose-500/10 text-rose-800 dark:text-rose-300"
                    : "text-foreground hover:bg-muted/10"
              }`}
            >
              <span className="w-9 text-right pr-2 text-[10px] text-muted-foreground select-none shrink-0 opacity-60">
                {change.leftLineNumber ?? ""}
              </span>
              <span className="w-9 text-right pr-2 text-[10px] text-muted-foreground select-none shrink-0 opacity-60">
                {change.rightLineNumber ?? ""}
              </span>
              <span
                className={`w-5 text-center select-none shrink-0 font-bold ${
                  isAdded
                    ? "text-emerald-500"
                    : isRemoved
                      ? "text-rose-500"
                      : "text-muted-foreground opacity-30"
                }`}
              >
                {isAdded ? "+" : isRemoved ? "-" : " "}
              </span>
              <pre className="flex-1 whitespace-pre-wrap break-all font-mono text-[11px] leading-5">
                {change.leftContent ?? change.rightContent ?? ""}
              </pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}
