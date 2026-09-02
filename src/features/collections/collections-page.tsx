import { useState } from "react";
import { Folder, Plus, Search, Upload } from "lucide-react";
import { useCollectionsStore } from "./store/collections-store";
import type { Collection, SavedRequest } from "./types";
import { CollectionTree } from "./components/collection-tree";
import { CollectionDetail } from "./components/collection-detail";
import { CreateCollectionModal } from "./components/create-collection-modal";
import { CreateFolderModal } from "./components/create-folder-modal";
import { ImportCollectionModal } from "./components/import-collection-modal";

export function CollectionsFeaturePage() {
  const collections = useCollectionsStore((state) => state.collections);
  const selectedCollectionId = useCollectionsStore((state) => state.selectedCollectionId);
  const selectedRequestId = useCollectionsStore((state) => state.selectedRequestId);
  const exportCollectionJson = useCollectionsStore((state) => state.exportCollectionJson);

  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateColModalOpen, setIsCreateColModalOpen] = useState(false);
  const [colToEdit, setColToEdit] = useState<Collection | null>(null);

  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [activeFolderColId, setActiveFolderColId] = useState<string>("");
  const [folderToEdit, setFolderToEdit] = useState<{ id: string; name: string } | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Selected collection object
  const selectedCollection =
    collections.find((c) => c.id === selectedCollectionId) || collections[0] || null;

  // Selected request object
  let selectedRequest: SavedRequest | null = null;
  if (selectedCollection && selectedRequestId) {
    selectedRequest =
      selectedCollection.requests.find((r) => r.id === selectedRequestId) || null;
    if (!selectedRequest) {
      for (const f of selectedCollection.folders) {
        const found = f.requests.find((r) => r.id === selectedRequestId);
        if (found) {
          selectedRequest = found;
          break;
        }
      }
    }
  }

  function handleOpenCreateFolder(colId: string) {
    setActiveFolderColId(colId);
    setFolderToEdit(null);
    setIsCreateFolderModalOpen(true);
  }

  function handleOpenEditFolder(colId: string, folderId: string, currentName: string) {
    setActiveFolderColId(colId);
    setFolderToEdit({ id: folderId, name: currentName });
    setIsCreateFolderModalOpen(true);
  }

  function handleOpenEditCollection(col: Collection) {
    setColToEdit(col);
    setIsCreateColModalOpen(true);
  }

  function handleExportCollection(colId: string) {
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

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Folder className="size-5" />
            <span>Collections</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Organize, save, and export your API requests into reusable collections and folders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Upload className="size-3.5" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setColToEdit(null);
              setIsCreateColModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-2 text-xs font-semibold text-background hover:opacity-90 transition-opacity"
          >
            <Plus className="size-3.5" />
            <span>New Collection</span>
          </button>
        </div>
      </div>

      {/* Main Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4 items-start">
        {/* Left: Collections Sidebar Tree */}
        <div className="rounded-xl border border-border bg-background p-3.5 space-y-3 shadow-2xs">
          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter collections & requests..."
              className="w-full rounded-md border border-border bg-muted/20 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-primary"
            />
          </div>

          {/* Tree Component */}
          <CollectionTree
            searchQuery={searchQuery}
            onOpenCreateFolder={handleOpenCreateFolder}
            onOpenEditFolder={handleOpenEditFolder}
            onOpenEditCollection={handleOpenEditCollection}
          />
        </div>

        {/* Right: Selected Item Detail Inspector */}
        <div className="min-w-0">
          <CollectionDetail
            collection={selectedCollection}
            selectedRequest={selectedRequest}
            onOpenCreateFolder={handleOpenCreateFolder}
            onExportCollection={handleExportCollection}
          />
        </div>
      </div>

      {/* Modals */}
      <CreateCollectionModal
        isOpen={isCreateColModalOpen}
        onClose={() => setIsCreateColModalOpen(false)}
        collectionIdToEdit={colToEdit?.id}
        initialName={colToEdit?.name}
        initialDescription={colToEdit?.description}
      />

      <CreateFolderModal
        isOpen={isCreateFolderModalOpen}
        onClose={() => setIsCreateFolderModalOpen(false)}
        collectionId={activeFolderColId}
        folderIdToEdit={folderToEdit?.id}
        initialName={folderToEdit?.name}
      />

      <ImportCollectionModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
    </div>
  );
}
