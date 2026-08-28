import { Link, Outlet } from "react-router-dom";

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 w-56 border-r border-border p-4">
        <h1 className="text-lg font-semibold">DevLens</h1>

        <nav className="mt-6 space-y-1">
          <Link
            to="/"
            className="block rounded-md px-3 py-2 text-sm hover:bg-muted"
          >
            Dashboard
          </Link>

          <Link
            to="/request"
            className="block rounded-md px-3 py-2 text-sm hover:bg-muted"
          >
            Request
          </Link>
        </nav>
      </aside>

      <div className="ml-56 min-h-screen">
        <header className="border-b border-border px-6 py-4">
          <span className="text-sm text-muted-foreground">API Workspace</span>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
