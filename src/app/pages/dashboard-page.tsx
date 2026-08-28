import { Link } from "react-router-dom";

export function DashboardPage() {
  return (
    <main className="min-h-screen bg-background p-8 text-foreground">
      <h1 className="text-3xl font-bold">DevLens</h1>

      <p className="mt-2 text-muted-foreground">API Development Workspace</p>

      <Link
        to="/request"
        className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
      >
        Create Request
      </Link>
    </main>
  );
}
