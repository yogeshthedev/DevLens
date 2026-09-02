import { Link } from "react-router-dom";
import { LogIn, LogOut } from "lucide-react";
import { Avatar } from "../ui/avatar";
import { useAuthStore } from "../../features/auth/store/auth-store";

export function UserMenu() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="space-y-1">
      {isAuthenticated && user ? (
        <div className="rounded-lg border border-border bg-muted/20 p-2.5">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <Avatar name={user.name} size="sm" />
              <div className="min-w-0">
                <span className="block truncate text-xs font-semibold text-foreground">
                  {user.name}
                </span>
                <span className="block truncate text-[10px] text-muted-foreground">
                  {user.email}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              aria-label="Sign Out"
              className="rounded p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="size-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <Link
          to="/login"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-foreground py-2 text-xs font-semibold text-background hover:opacity-90 transition-opacity shadow-2xs"
        >
          <LogIn className="size-3.5" />
          <span>Sign In / Register</span>
        </Link>
      )}
    </div>
  );
}
