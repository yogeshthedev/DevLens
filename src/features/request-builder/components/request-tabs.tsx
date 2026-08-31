import type { RequestTab } from "../types";
import { REQUEST_TABS } from "../constants";

type RequestTabsProps = {
  activeTab: RequestTab;
  onTabChange: (tab: RequestTab) => void;
};

export function RequestTabs({
  activeTab,
  onTabChange,
}: RequestTabsProps) {
  return (
    <div className="flex border-b border-border">
      {REQUEST_TABS.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={[
              "px-4 py-3 text-sm font-medium",
              isActive
                ? "border-b-2 border-foreground text-foreground"
                : "text-muted-foreground hover:text-foreground",
            ].join(" ")}
          >
            {tab.label}
          </button>
        );
      })}

      
    </div>
  );
}