import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Loader2, AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "../store/auth-store";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    navigate("/");
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);

    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Invalid email or password",
      );
    }
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-4 sm:p-6 relative">
      {/* Back to Workspace Link */}
      <Link
        to="/"
        className="absolute top-6 left-6 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-4" />
        <span>Back to DevLens Workspace</span>
      </Link>

      {/* Main Centered Login Box */}
      <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8 shadow-xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex size-11 items-center justify-center rounded-xl bg-foreground text-background font-mono text-base font-bold shadow-sm">
            DL
          </div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Sign in to DevLens
          </h1>
          <p className="text-xs text-muted-foreground">
            Sync collections, environments, and history with your local MongoDB.
          </p>
        </div>

        {/* Error Alert */}
        {localError && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle className="size-4 shrink-0" />
            <span>{localError}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="size-4 text-muted-foreground absolute left-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-foreground">Password</label>
            </div>
            <div className="relative flex items-center">
              <Lock className="size-4 text-muted-foreground absolute left-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-foreground py-2.5 font-semibold text-background hover:opacity-90 disabled:opacity-50 transition-opacity shadow-sm"
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            <span>{isLoading ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        {/* Features bullet points */}
        <div className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-1.5 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-2 text-foreground font-medium">
            <CheckCircle2 className="size-3.5 text-emerald-500" />
            <span>Instant MongoDB cloud persistence</span>
          </div>
          <div className="flex items-center gap-2 text-foreground font-medium">
            <CheckCircle2 className="size-3.5 text-emerald-500" />
            <span>Built-in CORS bypass request proxy</span>
          </div>
        </div>

        {/* Footer Link */}
        <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-foreground hover:underline"
          >
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
