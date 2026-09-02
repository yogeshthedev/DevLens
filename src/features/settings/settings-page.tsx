import { useState } from "react";
import {
  Settings,
  Sliders,
  Globe,
  Database,
  Keyboard,
} from "lucide-react";
import { GeneralSettings } from "./components/general-settings";
import { NetworkSettings } from "./components/network-settings";
import { DataSettings } from "./components/data-settings";
import { ShortcutsTable } from "./components/shortcuts-table";

type SettingsTab = "general" | "network" | "data" | "shortcuts";

export function SettingsFeaturePage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  const tabs: { id: SettingsTab; label: string; icon: typeof Sliders }[] = [
    {
      id: "general",
      label: "General & Appearance",
      icon: Sliders,
    },
    {
      id: "network",
      label: "Network & Proxy",
      icon: Globe,
    },
    {
      id: "data",
      label: "Data & Backup",
      icon: Database,
    },
    {
      id: "shortcuts",
      label: "Shortcuts",
      icon: Keyboard,
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Settings className="size-5 text-primary" />
            <span>Settings</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage your workspace appearance, network configuration, and data backups.
          </p>
        </div>
      </div>

      {/* 2. Sleek Horizontal Segmented Tab Bar */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl border border-border bg-muted/30 w-full sm:w-fit overflow-x-auto shadow-2xs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-background text-foreground shadow-2xs font-bold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              <Icon
                className={`size-3.5 ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Tab Content */}
      <div className="pt-1">
        {activeTab === "general" && <GeneralSettings />}
        {activeTab === "network" && <NetworkSettings />}
        {activeTab === "data" && <DataSettings />}
        {activeTab === "shortcuts" && <ShortcutsTable />}
      </div>
    </div>
  );
}
