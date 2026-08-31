import type { HttpMethod } from "../types";
import { HTTP_METHODS } from "../constants";

type RequestHeaderProps = {
  method: HttpMethod;
  url: string;
  onMethodChange: (method: HttpMethod) => void;
  onUrlChange: (url: string) => void;
};

export function RequestHeader({
  method,
  url,
  onMethodChange,
  onUrlChange,
}: RequestHeaderProps) {
  return (
    <div className="flex items-center gap-2">
      <select
        value={method}
        onChange={(event) => {
          onMethodChange(event.target.value as HttpMethod);
        }}
        className="rounded-md border border-border bg-background px-3 py-2 text-sm font-medium outline-none"
      >
        {HTTP_METHODS.map((methodOption) => (
          <option key={methodOption} value={methodOption}>
            {methodOption}
          </option>
        ))}
      </select>

      <input
        type="url"
        value={url}
        onChange={(event) => onUrlChange(event.target.value)}
        placeholder="https://api.example.com/users"
        className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none"
      />

      <button
        type="button"
        className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
      >
        Send
      </button>
    </div>
  );
}
