import { Link } from "react-router-dom";
import { User, LogIn, LogOut, CheckCircle2, ShieldCheck, Database } from "lucide-react";
import { useAuthStore } from "../../auth/store/auth-store";
import { Avatar } from "../../../components/ui/avatar";

export function AccountSettings() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="space-y-6">
      {/* Account Info Header */}
      <div>
        <h3 className="text-sm font-bold text-foreground">User Profile & Cloud Sync</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Manage your account session and local MongoDB database connection.
        </p>
      </div>

      {isAuthenticated && user ? (
        <div className="space-y-5">
          {/* Profile Card */}
          <div className="rounded-xl border border-border bg-muted/20 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Avatar name={user.name} size="md" />
              <div>
                <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <span>{user.name}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-3" />
                    <span>Active Session</span>
                  </span>
                </h4>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors shadow-2xs"
            >
              <LogOut className="size-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Database Connection Info */}
          <div className="rounded-xl border border-border bg-background p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-primary font-bold text-xs">
              <Database className="size-4" />
              <span>Local MongoDB Database</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Your collections, folders, environments, and execution history are automatically synced to your local MongoDB instance in real-time.
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-muted/40 font-mono text-xs border border-border">
              <span className="text-muted-foreground">Connection URI:</span>
              <span className="text-foreground font-semibold">mongodb://127.0.0.1:27017/devlens</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-background p-6 text-center space-y-3 max-w-lg mx-auto">
          <div className="size-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
            <User className="size-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Sign In to DevLens</h4>
            <p className="text-xs text-muted-foreground mt-1">
              Sign in or create an account to automatically store your collections and environments in MongoDB.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 pt-2">
            <Link
              to="/login"
              className="flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2 text-xs font-semibold text-background hover:opacity-90 transition-opacity shadow-2xs"
            >
              <LogIn className="size-3.5" />
              <span>Sign In</span>
            </Link>

            <Link
              to="/register"
              className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors shadow-2xs"
            >
              <ShieldCheck className="size-3.5" />
              <span>Register</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
