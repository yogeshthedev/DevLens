import { useState } from "react";
import { X, Lock, Mail, User as UserIcon, Loader2, AlertCircle } from "lucide-react";
import { useAuthStore } from "../store/auth-store";

type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);

    try {
      if (isRegister) {
        if (!name.trim()) {
          setLocalError("Please enter your name");
          return;
        }
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      onClose();
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Authentication failed",
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm rounded-xl border border-border bg-background p-6 shadow-xl space-y-4">
        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-foreground">
              {isRegister ? "Create DevLens Account" : "Sign In to DevLens"}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Sync collections, environments, and history to MongoDB.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Error Callout */}
        {localError && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/20 p-2.5 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle className="size-4 shrink-0" />
            <span>{localError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {isRegister && (
            <div className="space-y-1">
              <label className="font-semibold text-foreground">Full Name</label>
              <div className="relative flex items-center">
                <UserIcon className="size-3.5 text-muted-foreground absolute left-3" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Yogesh"
                  required
                  className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="font-semibold text-foreground">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="size-3.5 text-muted-foreground absolute left-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="developer@example.com"
                required
                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-foreground">Password</label>
            <div className="relative flex items-center">
              <Lock className="size-3.5 text-muted-foreground absolute left-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-foreground py-2 font-semibold text-background hover:opacity-90 disabled:opacity-50 transition-opacity mt-4 shadow-2xs"
          >
            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
            <span>
              {isLoading
                ? "Please wait..."
                : isRegister
                  ? "Create Account"
                  : "Sign In"}
            </span>
          </button>
        </form>

        {/* Switch mode */}
        <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border">
          {isRegister ? (
            <span>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setIsRegister(false);
                }}
                className="font-semibold text-primary underline"
              >
                Sign In
              </button>
            </span>
          ) : (
            <span>
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setIsRegister(true);
                }}
                className="font-semibold text-primary underline"
              >
                Create one
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
