import { Link } from "react-router-dom";
import {
  Send,
  FolderPlus,
  Globe,
  Braces,
  Split,
  Settings,
  ArrowRight,
} from "lucide-react";

export function DashboardQuickActions() {
  const tools = [
    {
      title: "Request Builder",
      description: "Craft HTTP requests, inspect headers, payloads, and live responses.",
      href: "/request",
      icon: Send,
      color: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      title: "Collections",
      description: "Organize, save, and export endpoints into structured folders.",
      href: "/collections",
      icon: FolderPlus,
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    {
      title: "Environments & Variables",
      description: "Configure base URLs, tokens, and secret variables across stages.",
      href: "/environments",
      icon: Globe,
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "JSON Viewer & Formatter",
      description: "Explore interactive JSON tree, format, minify, and generate schemas.",
      href: "/json-viewer",
      icon: Braces,
      color: "text-purple-500 bg-purple-500/10 border-purple-500/20",
    },
    {
      title: "Diff Comparator",
      description: "Side-by-side visual difference tool for API responses and files.",
      href: "/diff",
      icon: Split,
      color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    },
    {
      title: "Workspace Settings",
      description: "Manage default headers, timeouts, themes, and workspace backups.",
      href: "/settings",
      icon: Settings,
      color: "text-zinc-500 bg-zinc-500/10 border-zinc-500/20",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold tracking-tight text-foreground">
          Workspace Modules
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.title}
              to={tool.href}
              className="group rounded-xl border border-border bg-background p-4 shadow-2xs hover:border-primary/50 hover:bg-muted/20 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`flex size-9 items-center justify-center rounded-lg border ${tool.color}`}
                  >
                    <Icon className="size-4" />
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </div>

                <h3 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                  {tool.title}
                </h3>
                <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                  {tool.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
