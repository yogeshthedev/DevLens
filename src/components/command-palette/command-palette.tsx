import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import { commands } from "../../app/config/commands";

type CommandPaletteProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function CommandPalette({
  isOpen,
  onClose,
}: CommandPaletteProps) {
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const inputRef = useRef<HTMLInputElement>(null);

  const commandRefs = useRef<
    Array<HTMLButtonElement | null>
  >([]);

  const navigate = useNavigate();

  const query = search.trim().toLowerCase();

  const filteredCommands = query
    ? commands.filter((command) =>
        command.label
          .toLowerCase()
          .includes(query),
      )
    : commands;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setSelectedIndex(0);
    inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  useEffect(() => {        
    commandRefs.current[selectedIndex]?.scrollIntoView({   // why we use scrollIntoView here is to make sure that the selected command is visible in the viewport when navigating through the command palette using keyboard arrows. This ensures a better user experience by automatically scrolling the list to bring the selected item into view, especially when the list of commands is long and some items may be out of view.
      block: "nearest",
    });
  }, [selectedIndex]);

  if (!isOpen) {
    return null;
  }

  function handleClose() {
    setSearch("");
    setSelectedIndex(0);
    onClose();
  }

  function handleNavigate(href: string) {
    navigate(href);
    handleClose();
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Escape") {
      handleClose();
      return;
    }

    if (filteredCommands.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setSelectedIndex((current) =>
        current < filteredCommands.length - 1
          ? current + 1
          : 0,
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setSelectedIndex((current) =>
        current > 0
          ? current - 1
          : filteredCommands.length - 1,
      );

      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      const selectedCommand =
        filteredCommands[selectedIndex];

      if (selectedCommand) {
        handleNavigate(selectedCommand.href);
      }
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[15vh]">
      <button
        type="button"
        aria-label="Close command palette"
        onClick={handleClose}
        className="fixed inset-0 bg-black/40"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-border bg-background shadow-xl"
      >
        <div className="border-b border-border p-3">
          <input
            ref={inputRef}
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="Search DevLens..."
            className="w-full bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filteredCommands.length > 0 ? (
            filteredCommands.map((command, index) => {
              const Icon = command.icon;
              const isSelected =
                index === selectedIndex;

              return (
                <button
                  key={command.id}
                  ref={(element) => {
                    commandRefs.current[index] =
                      element;
                  }}
                  type="button"
                  onClick={() =>
                    handleNavigate(command.href)
                  }
                  className={[
                    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors",
                    isSelected
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  ].join(" ")}
                >
                  <Icon className="size-4 shrink-0" />

                  <span>{command.label}</span>
                </button>
              );
            })
          ) : (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              No commands found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}