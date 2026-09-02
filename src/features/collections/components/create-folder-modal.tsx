import { useState } from "react";
import { FolderPlus, X } from "lucide-react";
import { useCollectionsStore } from "../store/collections-store";

type CreateFolderModalProps = {
  isOpen: boolean;
  onClose: () => void;
  collectionId: string;
  folderIdToEdit?: string | null;
  initialName?: string;
};

export function CreateFolderModal({
  isOpen,
  onClose,
  collectionId,
  folderIdToEdit,
  initialName = "",
}: CreateFolderModalProps) {
  const [name, setName] = useState(initialName);
  const createFolder = useCollectionsStore((state) => state.createFolder);
  const updateFolder = useCollectionsStore((state) => state.updateFolder);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    if (folderIdToEdit) {
      updateFolder(collectionId, folderIdToEdit, name.trim());
    } else {
      createFolder(collectionId, name.trim());
    }

    setName("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-sm rounded-xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <FolderPlus className="size-5 text-primary" />
            <h2 className="text-base font-semibold">
              {folderIdToEdit ? "Rename Folder" : "New Folder"}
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
            <label htmlFor="folder-name" className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Folder Name *
            </label>
            <input
              id="folder-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Authentication, Users, Analytics"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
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
              {folderIdToEdit ? "Save" : "Create Folder"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
