import { Avatar } from "../ui/avatar";

type UserMenuProps = {
  name: string;
  role?: string;
};

export function UserMenu({
  name,
  role,
}: UserMenuProps) {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-muted"
      aria-label={`Open account menu for ${name}`}
    >
      <Avatar
        name={name}
        size="sm"
      />

      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">
          {name}
        </span>

        <span className="block truncate text-xs text-muted-foreground">
          {role}
        </span>
      </span>
    </button>
  );
}