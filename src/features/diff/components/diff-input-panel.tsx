import { ArrowLeftRight, Upload, Sparkles, Trash2 } from "lucide-react";
import { formatIfJson } from "../utils/diff-engine";

type DiffInputPanelProps = {
  leftText: string;
  setLeftText: (text: string) => void;
  rightText: string;
  setRightText: (text: string) => void;
  leftTitle: string;
  setLeftTitle: (title: string) => void;
  rightTitle: string;
  setRightTitle: (title: string) => void;
  onSwap: () => void;
};

export function DiffInputPanel({
  leftText,
  setLeftText,
  rightText,
  setRightText,
  leftTitle,
  setLeftTitle,
  rightTitle,
  setRightTitle,
  onSwap,
}: DiffInputPanelProps) {
  function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content) {
        setter(content);
      }
    };
    reader.readAsText(file);
  }

  const leftLines = leftText.split("\n").length;
  const rightLines = rightText.split("\n").length;

  return (
    <div className="space-y-3">
      {/* Inputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 relative items-stretch">
        {/* Left Input Pane */}
        <div className="rounded-xl border border-border bg-background shadow-2xs overflow-hidden flex flex-col">
          {/* Pane Header */}
          <div className="flex items-center justify-between border-b border-border bg-muted/30 px-3 py-2 text-xs">
            <div className="flex items-center gap-2 flex-1 min-w-0 mr-2">
              <span className="size-2 rounded-full bg-red-500 shrink-0" />
              <input
                type="text"
                value={leftTitle}
                onChange={(e) => setLeftTitle(e.target.value)}
                placeholder="Original / Base Input"
                className="font-semibold text-foreground bg-transparent outline-none w-full truncate"
              />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] text-muted-foreground font-mono mr-1">
                {leftLines} lines
              </span>

              <button
                type="button"
                onClick={() => setLeftText(formatIfJson(leftText))}
                title="Format if JSON"
                className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <Sparkles className="size-3 text-amber-500" />
              </button>

              <label
                title="Upload file"
                className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <Upload className="size-3" />
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, setLeftText)}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() => setLeftText("")}
                title="Clear input"
                className="rounded p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          </div>

          <textarea
            value={leftText}
            onChange={(e) => setLeftText(e.target.value)}
            placeholder="Paste original or base content..."
            rows={10}
            spellCheck={false}
            className="w-full bg-background p-3 font-mono text-xs text-foreground outline-none resize-y flex-1 min-h-[160px]"
          />
        </div>

        {/* Swap Button (Floating between columns on desktop) */}
        <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <button
            type="button"
            onClick={onSwap}
            title="Swap Left & Right inputs"
            aria-label="Swap Left and Right inputs"
            className="rounded-full border border-border bg-background p-2 shadow-md hover:bg-muted text-muted-foreground hover:text-foreground transition-all hover:scale-110"
          >
            <ArrowLeftRight className="size-3.5" />
          </button>
        </div>

        {/* Right Input Pane */}
        <div className="rounded-xl border border-border bg-background shadow-2xs overflow-hidden flex flex-col">
          {/* Pane Header */}
          <div className="flex items-center justify-between border-b border-border bg-muted/30 px-3 py-2 text-xs">
            <div className="flex items-center gap-2 flex-1 min-w-0 mr-2">
              <span className="size-2 rounded-full bg-emerald-500 shrink-0" />
              <input
                type="text"
                value={rightTitle}
                onChange={(e) => setRightTitle(e.target.value)}
                placeholder="Modified / Target Input"
                className="font-semibold text-foreground bg-transparent outline-none w-full truncate"
              />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] text-muted-foreground font-mono mr-1">
                {rightLines} lines
              </span>

              <button
                type="button"
                onClick={() => setRightText(formatIfJson(rightText))}
                title="Format if JSON"
                className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <Sparkles className="size-3 text-amber-500" />
              </button>

              <label
                title="Upload file"
                className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <Upload className="size-3" />
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, setRightText)}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() => setRightText("")}
                title="Clear input"
                className="rounded p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          </div>

          <textarea
            value={rightText}
            onChange={(e) => setRightText(e.target.value)}
            placeholder="Paste modified or target content..."
            rows={10}
            spellCheck={false}
            className="w-full bg-background p-3 font-mono text-xs text-foreground outline-none resize-y flex-1 min-h-[160px]"
          />
        </div>
      </div>
    </div>
  );
}
