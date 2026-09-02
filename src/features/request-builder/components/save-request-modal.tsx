import { useState } from "react";
import { Bookmark, X } from "lucide-react";
import { useCollectionsStore } from "../../collections/store/collections-store";
import { useRequestStore } from "../store/request-store";

type SaveRequestModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function SaveRequestModal({ isOpen, onClose }: SaveRequestModalProps) {
  const collections = useCollectionsStore((state) => state.collections);
  const saveRequest = useCollectionsStore((state) => state.saveRequest);
  const createCollection = useCollectionsStore((state) => state.createCollection);

  const request = useRequestStore((state) => state.request);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(
    collections[0]?.id || "",
  );
  const [selectedFolderId, setSelectedFolderId] = useState<string>("");
  const [isCreatingNewCollection, setIsCreatingNewCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");

  if (!isOpen) return null;

  const currentCollection = collections.find((c) => c.id === selectedCollectionId);
  const availableFolders = currentCollection?.folders || [];

  function handleSave() {
    let targetCollectionId = selectedCollectionId;

    if (isCreatingNewCollection && newCollectionName.trim()) {
      targetCollectionId = createCollection(newCollectionName.trim());
    }

    if (!targetCollectionId) {
      targetCollectionId = createCollection("My Collection");
    }

    const defaultTitle = name.trim() || request.url || "Untitled Request";

    saveRequest(
      targetCollectionId,
      request,
      defaultTitle,
      selectedFolderId || undefined,
      description.trim() || undefined,
    );

    setName("");
    setDescription("");
    setIsCreatingNewCollection(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Bookmark className="size-5 text-primary" />
            <h2 className="text-base font-semibold">Save to Collection</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Request Name */}
          <div>
            <label htmlFor="req-name" className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Request Name
            </label>
            <input
              id="req-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={request.url || "e.g. Get User Profile"}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Collection Selection */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="col-select" className="text-xs font-semibold text-muted-foreground">
                Target Collection
              </label>
              <button
                type="button"
                onClick={() => setIsCreatingNewCollection(!isCreatingNewCollection)}
                className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1"
              >
                {isCreatingNewCollection ? "Choose Existing" : "+ New Collection"}
              </button>
            </div>

            {isCreatingNewCollection ? (
              <input
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="Enter new collection name..."
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
              />
            ) : (
              <select
                id="col-select"
                value={selectedCollectionId}
                onChange={(e) => {
                  setSelectedCollectionId(e.target.value);
                  setSelectedFolderId("");
                }}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
              >
                {collections.length === 0 ? (
                  <option value="">No collections exist</option>
                ) : (
                  collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))
                )}
              </select>
            )}
          </div>

          {/* Folder Selection (if available and not creating new collection) */}
          {!isCreatingNewCollection && availableFolders.length > 0 && (
            <div>
              <label htmlFor="folder-select" className="block text-xs font-semibold text-muted-foreground mb-1.5">
                Target Folder (Optional)
              </label>
              <select
                id="folder-select"
                value={selectedFolderId}
                onChange={(e) => setSelectedFolderId(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
              >
                <option value="">Collection Root (No folder)</option>
                {availableFolders.map((f) => (
                  <option key={f.id} value={f.id}>
                    📁 {f.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Description */}
          <div>
            <label htmlFor="req-desc" className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Description (Optional)
            </label>
            <textarea
              id="req-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this request do?"
              rows={2}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border bg-muted/10 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity"
          >
            <Bookmark className="size-3.5" />
            <span>Save Request</span>
          </button>
        </div>
      </div>
    </div>
  );
}
