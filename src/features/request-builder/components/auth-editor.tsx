import { Shield, Key, Lock, User } from "lucide-react";
import { useRequestStore } from "../store/request-store";

export function AuthEditor() {
  const auth = useRequestStore((state) => state.request.auth);
  const setAuth = useRequestStore((state) => state.setAuth);

  return (
    <div className="space-y-4 max-w-lg">
      <div className="flex items-center gap-3">
        <label htmlFor="auth-type" className="text-xs font-semibold text-muted-foreground shrink-0">
          Auth Type:
        </label>

        <select
          id="auth-type"
          value={auth.type}
          onChange={(event) => {
            const type = event.target.value;

            if (type === "none") {
              setAuth({ type: "none" });
              return;
            }

            if (type === "bearer") {
              setAuth({ type: "bearer", token: "" });
              return;
            }

            if (type === "basic") {
              setAuth({ type: "basic", username: "", password: "" });
              return;
            }

            setAuth({
              type: "api-key",
              key: "",
              value: "",
              location: "header",
            });
          }}
          className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground outline-none cursor-pointer"
        >
          <option value="none">No Auth</option>
          <option value="bearer">Bearer Token</option>
          <option value="basic">Basic Auth</option>
          <option value="api-key">API Key</option>
        </select>
      </div>

      {auth.type === "none" && (
        <div className="rounded-lg border border-dashed border-border py-8 text-center">
          <Shield className="size-6 text-muted-foreground/40 mx-auto mb-1" />
          <p className="text-xs text-muted-foreground">This request does not use authentication headers.</p>
        </div>
      )}

      {auth.type === "bearer" && (
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-muted-foreground uppercase">
            Token
          </label>
          <div className="relative flex items-center">
            <Key className="size-3.5 text-muted-foreground absolute left-3" />
            <input
              type="text"
              value={auth.token}
              onChange={(event) =>
                setAuth({
                  type: "bearer",
                  token: event.target.value,
                })
              }
              placeholder="e.g. eyJhbGciOiJIUzI1NiIsInR5..."
              className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-xs font-mono text-foreground outline-none focus:border-primary"
            />
          </div>
        </div>
      )}

      {auth.type === "basic" && (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase">
              Username
            </label>
            <div className="relative flex items-center">
              <User className="size-3.5 text-muted-foreground absolute left-3" />
              <input
                type="text"
                value={auth.username}
                onChange={(event) =>
                  setAuth({
                    type: "basic",
                    username: event.target.value,
                    password: auth.password,
                  })
                }
                placeholder="Username"
                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-xs font-mono text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="size-3.5 text-muted-foreground absolute left-3" />
              <input
                type="password"
                value={auth.password}
                onChange={(event) =>
                  setAuth({
                    type: "basic",
                    username: auth.username,
                    password: event.target.value,
                  })
                }
                placeholder="Password"
                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-xs font-mono text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>
        </div>
      )}

      {auth.type === "api-key" && (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase">
              Key Name
            </label>
            <input
              type="text"
              value={auth.key}
              onChange={(event) =>
                setAuth({
                  ...auth,
                  key: event.target.value,
                })
              }
              placeholder="e.g. X-API-KEY or api_key"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-mono text-foreground outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-muted-foreground uppercase">
              Value
            </label>
            <input
              type="text"
              value={auth.value}
              onChange={(event) =>
                setAuth({
                  ...auth,
                  value: event.target.value,
                })
              }
              placeholder="Secret API key value"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-mono text-foreground outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <label className="text-xs font-semibold text-muted-foreground">Add to:</label>
            <select
              value={auth.location}
              onChange={(event) =>
                setAuth({
                  ...auth,
                  location: event.target.value as "header" | "query",
                })
              }
              className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium outline-none cursor-pointer"
            >
              <option value="header">Request Header</option>
              <option value="query">Query Params</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
