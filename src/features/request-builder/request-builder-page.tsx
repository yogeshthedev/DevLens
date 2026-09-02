import { WorkspaceTabs } from "./components/workspace-tabs";
import { RequestHeader } from "./components/request-header";
import { RequestTabs } from "./components/request-tabs";
import { ParamsEditor } from "./components/params-editor";
import { HeadersEditor } from "./components/headers-editor";
import { BodyEditor } from "./components/body-editor";
import { AuthEditor } from "./components/auth-editor";
import { ResponsePanel } from "./components/response-panel";
import { useRequestStore } from "./store/request-store";

export function RequestBuilderPage() {
  const activeTab = useRequestStore((state) => state.activeTab);
  const setActiveTab = useRequestStore((state) => state.setActiveTab);

  return (
    <div className="space-y-4">
      {/* Workspace Tabs */}
      <WorkspaceTabs />

      {/* Request Header Bar */}
      <RequestHeader />

      {/* Request Configuration Tabs */}
      <div className="rounded-lg border border-border bg-background shadow-2xs overflow-hidden">
        <RequestTabs activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="p-4">
          {activeTab === "params" && <ParamsEditor />}

          {activeTab === "headers" && <HeadersEditor />}

          {activeTab === "body" && <BodyEditor />}

          {activeTab === "auth" && <AuthEditor />}
        </div>
      </div>

      {/* Response Panel */}
      <div className="rounded-lg border border-border bg-background shadow-2xs overflow-hidden">
        <ResponsePanel />
      </div>
    </div>
  );
}
