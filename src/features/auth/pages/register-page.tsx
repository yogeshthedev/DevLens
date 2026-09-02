import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, Loader2, AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "../store/auth-store";

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    navigate("/");
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);

    if (!name.trim()) {
      setLocalError("Please enter your name");
      return;
    }

    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Failed to create account",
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

      {/* Main Centered Register Box */}
      <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8 shadow-xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex size-11 items-center justify-center rounded-xl bg-foreground text-background font-mono text-base font-bold shadow-sm">
            DL
          </div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Create DevLens Account
          </h1>
          <p className="text-xs text-muted-foreground">
            Start saving your API requests and environments to MongoDB.
          </p>
        </div>

        {/* Error Alert */}
        {localError && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle className="size-4 shrink-0" />
            <span>{localError}</span>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Full Name
            </label>
            <div className="relative flex items-center">
              <User className="size-4 text-muted-foreground absolute left-3" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                required
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>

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
            <label className="font-semibold text-foreground">Password</label>
            <div className="relative flex items-center">
              <Lock className="size-4 text-muted-foreground absolute left-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
                minLength={6}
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
            <span>{isLoading ? "Creating Account..." : "Create Account"}</span>
          </button>
        </form>

        {/* Features bullet points */}
        <div className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-1.5 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-2 text-foreground font-medium">
            <CheckCircle2 className="size-3.5 text-emerald-500" />
            <span>Encrypted local authentication with JWT</span>
          </div>
          <div className="flex items-center gap-2 text-foreground font-medium">
            <CheckCircle2 className="size-3.5 text-emerald-500" />
            <span>Automatic sync to local MongoDB</span>
          </div>
        </div>

        {/* Footer Link */}
        <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-foreground hover:underline"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
