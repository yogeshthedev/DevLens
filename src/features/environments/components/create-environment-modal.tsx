import { useState } from "react";
import { Globe, X } from "lucide-react";
import { useEnvironmentsStore } from "../store/environments-store";

type CreateEnvironmentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  envIdToEdit?: string | null;
  initialName?: string;
  initialDescription?: string;
};

export function CreateEnvironmentModal({
  isOpen,
  onClose,
  envIdToEdit,
  initialName = "",
  initialDescription = "",
}: CreateEnvironmentModalProps) {
  if (!isOpen) return null;

  return (
    <CreateEnvironmentModalForm
      key={envIdToEdit || "new-env"}
      onClose={onClose}
      envIdToEdit={envIdToEdit}
      initialName={initialName}
      initialDescription={initialDescription}
    />
  );
}

function CreateEnvironmentModalForm({
  onClose,
  envIdToEdit,
  initialName,
  initialDescription,
}: {
  onClose: () => void;
  envIdToEdit?: string | null;
  initialName: string;
  initialDescription: string;
}) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const createEnvironment = useEnvironmentsStore((state) => state.createEnvironment);
  const updateEnvironment = useEnvironmentsStore((state) => state.updateEnvironment);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    if (envIdToEdit) {
      updateEnvironment(envIdToEdit, {
        name: name.trim(),
        description: description.trim(),
      });
    } else {
      createEnvironment(name.trim(), description.trim());
    }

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

      <div className="relative z-10 w-full max-w-md rounded-xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Globe className="size-5 text-primary" />
            <h2 className="text-base font-semibold">
              {envIdToEdit ? "Edit Environment" : "New Environment"}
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
            <label
              htmlFor="env-name"
              className="block text-xs font-semibold text-muted-foreground mb-1.5"
            >
              Environment Name *
            </label>
            <input
              id="env-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Staging, Production, Local Docker"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label
              htmlFor="env-desc"
              className="block text-xs font-semibold text-muted-foreground mb-1.5"
            >
              Description (Optional)
            </label>
            <textarea
              id="env-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe this environment's target servers or configuration..."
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
              {envIdToEdit ? "Save Changes" : "Create Environment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
