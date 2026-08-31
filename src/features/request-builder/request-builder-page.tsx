import { useState } from "react";

import { RequestTabs } from "./components/request-tabs";
import type { RequestTab } from "./types";
import { RequestHeader } from "./components/request-header";
import { useRequestBuilder } from "./hooks/use-request-builder";
import { ParamsEditor } from "./components/params-editor";

export function RequestBuilderPage() {
    const {
        request,
        setMethod,
        setUrl,
        addParam,
        updateParam,
        removeParam,
        toggleParam,
    } = useRequestBuilder();

    const [activeTab, setActiveTab] =
        useState<RequestTab>("params");

    return (
        <div className="space-y-4">
            <RequestHeader
                method={request.method}
                url={request.url}
                onMethodChange={setMethod}
                onUrlChange={setUrl}
            />

            <div className="rounded-lg border border-border">
                <RequestTabs
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                />

                <div className="p-4">
                    {activeTab === "params" && (
                        <ParamsEditor
                            params={request.params}
                            onAdd={addParam}
                            onUpdate={updateParam}
                            onRemove={removeParam}
                            onToggle={toggleParam}
                        />
                    )}

                    {activeTab === "headers" && (
                        <div>Headers editor coming later.</div>
                    )}

                    {activeTab === "body" && (
                        <div>Body editor coming later.</div>
                    )}

                    {activeTab === "auth" && (
                        <div>Auth editor coming later.</div>
                    )}
                </div>
            </div>


        </div>
    );
}