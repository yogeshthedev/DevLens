import { useState } from "react";
import { FolderPlus, X } from "lucide-react";
import { useCollectionsStore } from "../store/collections-store";

type CreateCollectionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  collectionIdToEdit?: string | null;
  initialName?: string;
  initialDescription?: string;
};

export function CreateCollectionModal({
  isOpen,
  onClose,
  collectionIdToEdit,
  initialName = "",
  initialDescription = "",
}: CreateCollectionModalProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const createCollection = useCollectionsStore((state) => state.createCollection);
  const updateCollection = useCollectionsStore((state) => state.updateCollection);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    if (collectionIdToEdit) {
      updateCollection(collectionIdToEdit, {
        name: name.trim(),
        description: description.trim(),
      });
    } else {
      createCollection(name.trim(), description.trim());
    }

    setName("");
    setDescription("");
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

      <div className="relative z-10 w-full max-w-md rounded-xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <FolderPlus className="size-5 text-primary" />
            <h2 className="text-base font-semibold">
              {collectionIdToEdit ? "Edit Collection" : "New Collection"}
            </h2>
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="col-name" className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Collection Name *
            </label>
            <input
              id="col-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Payments API, Auth Service"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label htmlFor="col-desc" className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Description (Optional)
            </label>
            <textarea
              id="col-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this API collection..."
              rows={3}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="rounded-md bg-foreground px-4 py-2 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {collectionIdToEdit ? "Save Changes" : "Create Collection"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
