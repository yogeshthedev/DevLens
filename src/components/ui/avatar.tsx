type AvatarProps = {
  name: string;
  size?: "sm" | "md";
};

export function Avatar({
  name,
  size = "md",
}: AvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sizeClass =
    size === "sm"
      ? "size-7 text-xs"
      : "size-9 text-sm";

  return (
    <div
      className={[
        "flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-foreground",
        sizeClass,
      ].join(" ")}
      aria-label={`${name} avatar`}
    >
      {initials}
    </div>
  );
}