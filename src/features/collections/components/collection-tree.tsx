import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Edit2,
  Folder,
  FolderOpen,
  FolderPlus,
  MoreVertical,
  Trash2,
} from "lucide-react";
import type { Collection, CollectionFolder, SavedRequest } from "../types";
import { useCollectionsStore } from "../store/collections-store";
import { METHOD_COLORS } from "../../request-builder/constants";

type CollectionTreeProps = {
  searchQuery: string;
  onOpenCreateFolder: (collectionId: string) => void;
  onOpenEditFolder: (collectionId: string, folderId: string, currentName: string) => void;
  onOpenEditCollection: (collection: Collection) => void;
};

export function CollectionTree({
  searchQuery,
  onOpenCreateFolder,
  onOpenEditFolder,
  onOpenEditCollection,
}: CollectionTreeProps) {
  const collections = useCollectionsStore((state) => state.collections);
  const selectedCollectionId = useCollectionsStore((state) => state.selectedCollectionId);
  const selectedRequestId = useCollectionsStore((state) => state.selectedRequestId);
  const setSelectedCollectionId = useCollectionsStore((state) => state.setSelectedCollectionId);
  const setSelectedRequestId = useCollectionsStore((state) => state.setSelectedRequestId);

  const deleteCollection = useCollectionsStore((state) => state.deleteCollection);
  const deleteFolder = useCollectionsStore((state) => state.deleteFolder);
  const deleteSavedRequest = useCollectionsStore((state) => state.deleteSavedRequest);
  const duplicateSavedRequest = useCollectionsStore((state) => state.duplicateSavedRequest);
  const exportCollectionJson = useCollectionsStore((state) => state.exportCollectionJson);

  // Expanded folders and collections state
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  function toggleNode(nodeId: string) {
    setExpandedNodes((prev) => ({
      ...prev,
      [nodeId]: !prev[nodeId],
    }));
  }

  function handleExportSingleCollection(colId: string) {
    const json = exportCollectionJson(colId);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devlens-collection-${colId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const query = searchQuery.trim().toLowerCase();

  if (collections.length === 0) {
    return (
      <div className="py-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-lg p-3">
        <Folder className="size-6 mx-auto mb-2 opacity-40 text-muted-foreground" />
        <p className="font-semibold text-foreground">No collections yet</p>
        <p className="mt-1 text-[11px]">Click "+ New Collection" or import a file above.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 select-none text-xs">
      {collections.map((collection) => {
        const isColExpanded = expandedNodes[collection.id] ?? true;
        const isColSelected = selectedCollectionId === collection.id && !selectedRequestId;

        // Filter requests by search if provided
        const allRequestsCount =
          collection.requests.length +
          collection.folders.reduce((acc, f) => acc + f.requests.length, 0);

        return (
          <div key={collection.id} className="rounded-lg border border-border/60 bg-muted/10 overflow-hidden">
            {/* Collection Header */}
            <div
              onClick={() => {
                setSelectedCollectionId(collection.id);
                setSelectedRequestId(null);
                toggleNode(collection.id);
              }}
              className={[
                "group flex items-center justify-between px-2.5 py-2 cursor-pointer transition-colors",
                isColSelected ? "bg-muted/70 text-foreground font-semibold" : "hover:bg-muted/40 text-foreground",
              ].join(" ")}
            >
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleNode(collection.id);
                  }}
                  className="p-0.5 text-muted-foreground hover:text-foreground"
                >
                  {isColExpanded ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                </button>
                <Folder className="size-4 text-primary shrink-0" />
                <span className="font-semibold truncate">{collection.name}</span>
                <span className="text-[10px] text-muted-foreground font-mono font-normal">
                  ({allRequestsCount})
                </span>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenCreateFolder(collection.id);
                  }}
                  title="New Folder"
                  className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <FolderPlus className="size-3.5" />
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenuId(activeMenuId === collection.id ? null : collection.id);
                    }}
                    title="Collection Actions"
                    className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted"
                  >
                    <MoreVertical className="size-3.5" />
                  </button>

                  {/* Dropdown Menu */}
                  {activeMenuId === collection.id && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 top-6 z-30 w-36 rounded-md border border-border bg-background shadow-lg p-1 space-y-0.5 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onOpenEditCollection(collection);
                          setActiveMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Edit2 className="size-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleExportSingleCollection(collection.id);
                          setActiveMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Download className="size-3" />
                        <span>Export</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete collection "${collection.name}"?`)) {
                            deleteCollection(collection.id);
                          }
                          setActiveMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Collection Contents (Folders & Requests) */}
            {isColExpanded && (
              <div className="border-t border-border/40 pl-3 pr-1 py-1 space-y-1">
                {/* Folders */}
                {collection.folders.map((folder: CollectionFolder) => {
                  const isFolderExpanded = expandedNodes[folder.id] ?? true;

                  return (
                    <div key={folder.id} className="space-y-0.5">
                      <div
                        onClick={() => toggleNode(folder.id)}
                        className="group flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-muted/50 cursor-pointer text-muted-foreground hover:text-foreground"
                      >
                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleNode(folder.id);
                            }}
                            className="p-0.5 text-muted-foreground"
                          >
                            {isFolderExpanded ? (
                              <ChevronDown className="size-3" />
                            ) : (
                              <ChevronRight className="size-3" />
                            )}
                          </button>
                          {isFolderExpanded ? (
                            <FolderOpen className="size-3.5 text-amber-500 shrink-0" />
                          ) : (
                            <Folder className="size-3.5 text-amber-500 shrink-0" />
                          )}
                          <span className="truncate font-medium">{folder.name}</span>
                          <span className="text-[10px] opacity-60">({folder.requests.length})</span>
                        </div>

                        {/* Folder actions */}
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenEditFolder(collection.id, folder.id, folder.name);
                            }}
                            title="Rename Folder"
                            className="p-1 rounded text-muted-foreground hover:text-foreground"
                          >
                            <Edit2 className="size-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm(`Delete folder "${folder.name}"?`)) {
                                deleteFolder(collection.id, folder.id);
                              }
                            }}
                            title="Delete Folder"
                            className="p-1 rounded text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </div>
                      </div>

                      {/* Folder Requests */}
                      {isFolderExpanded && (
                        <div className="pl-5 space-y-0.5">
                          {folder.requests.length === 0 ? (
                            <div className="py-1 px-2 text-[11px] text-muted-foreground/60 italic">
                              Folder is empty
                            </div>
                          ) : (
                            folder.requests.map((req: SavedRequest) => {
                              if (query && !req.name.toLowerCase().includes(query) && !req.request.url.toLowerCase().includes(query)) {
                                return null;
                              }
                              const isReqSelected = selectedRequestId === req.id;
                              const methodStyle = METHOD_COLORS[req.request.method] || {
                                text: "text-foreground",
                                bg: "bg-muted",
                              };

                              return (
                                <div
                                  key={req.id}
                                  onClick={() => {
                                    setSelectedCollectionId(collection.id);
                                    setSelectedRequestId(req.id);
                                  }}
                                  className={[
                                    "group flex items-center justify-between px-2 py-1 rounded-md cursor-pointer transition-colors",
                                    isReqSelected
                                      ? "bg-primary/10 text-primary font-semibold"
                                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                  ].join(" ")}
                                >
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <span
                                      className={[
                                        "text-[10px] font-bold font-mono px-1 py-0.2 rounded shrink-0",
                                        methodStyle.bg,
                                        methodStyle.text,
                                      ].join(" ")}
                                    >
                                      {req.request.method}
                                    </span>
                                    <span className="truncate">{req.name}</span>
                                  </div>

                                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        duplicateSavedRequest(collection.id, req.id);
                                      }}
                                      title="Duplicate"
                                      className="p-1 rounded text-muted-foreground hover:text-foreground"
                                    >
                                      <Copy className="size-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteSavedRequest(collection.id, req.id);
                                      }}
                                      title="Delete"
                                      className="p-1 rounded text-muted-foreground hover:text-destructive"
                                    >
                                      <Trash2 className="size-3" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Root Collection Requests */}
                {collection.requests.map((req: SavedRequest) => {
                  if (query && !req.name.toLowerCase().includes(query) && !req.request.url.toLowerCase().includes(query)) {
                    return null;
                  }
                  const isReqSelected = selectedRequestId === req.id;
                  const methodStyle = METHOD_COLORS[req.request.method] || {
                    text: "text-foreground",
                    bg: "bg-muted",
                  };

                  return (
                    <div
                      key={req.id}
                      onClick={() => {
                        setSelectedCollectionId(collection.id);
                        setSelectedRequestId(req.id);
                      }}
                      className={[
                        "group flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer transition-colors",
                        isReqSelected
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      ].join(" ")}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className={[
                            "text-[10px] font-bold font-mono px-1 py-0.2 rounded shrink-0",
                            methodStyle.bg,
                            methodStyle.text,
                          ].join(" ")}
                        >
                          {req.request.method}
                        </span>
                        <span className="truncate">{req.name}</span>
                      </div>

                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateSavedRequest(collection.id, req.id);
                          }}
                          title="Duplicate"
                          className="p-1 rounded text-muted-foreground hover:text-foreground"
                        >
                          <Copy className="size-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSavedRequest(collection.id, req.id);
                          }}
                          title="Delete"
                          className="p-1 rounded text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
