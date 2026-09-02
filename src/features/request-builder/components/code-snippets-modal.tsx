import { useState } from "react";
import { Check, Code2, Copy, X } from "lucide-react";
import { generateCodeSnippet, type CodeLanguage } from "../utils/code-generator";
import { useRequestStore } from "../store/request-store";

type CodeSnippetsModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const LANGUAGES: { id: CodeLanguage; label: string }[] = [
  { id: "curl", label: "cURL" },
  { id: "fetch", label: "Fetch (JS)" },
  { id: "axios", label: "Axios (JS)" },
  { id: "python", label: "Python (Requests)" },
  { id: "node", label: "Node.js" },
  { id: "go", label: "Go" },
];

export function CodeSnippetsModal({ isOpen, onClose }: CodeSnippetsModalProps) {
  const [selectedLang, setSelectedLang] = useState<CodeLanguage>("curl");
  const [copied, setCopied] = useState(false);
  const request = useRequestStore((state) => state.request);

  if (!isOpen) return null;

  const snippet = generateCodeSnippet(request, selectedLang);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-3xl rounded-xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Code2 className="size-5 text-primary" />
            <h2 className="text-base font-semibold">Generate Code Snippet</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Language Tabs */}
        <div className="flex items-center gap-1 border-b border-border bg-muted/20 px-4 py-2 overflow-x-auto">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => {
                setSelectedLang(lang.id);
                setCopied(false);
              }}
              className={[
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors shrink-0",
                selectedLang === lang.id
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {lang.label}
            </button>
          ))}
        </div>

        {/* Code Content */}
        <div className="relative p-4 flex-1 overflow-auto bg-zinc-950 text-zinc-100 min-h-[260px] max-h-[50vh]">
          <pre className="font-mono text-xs leading-relaxed whitespace-pre overflow-x-auto">
            <code>{snippet}</code>
          </pre>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border bg-muted/10 px-5 py-3.5">
          <span className="text-xs text-muted-foreground">
            Copy and paste this snippet directly into your project.
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity"
            >
              {copied ? (
                <>
                  <Check className="size-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  <span>Copy Snippet</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
