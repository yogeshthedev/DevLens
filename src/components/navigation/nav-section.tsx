import type { NavigationSection } from "../../app/config/navigation";
import { NavItem } from "./nav-item";

type NavSectionProps = {
  section: NavigationSection;
  onNavigate?: () => void;
};

export function NavSection({ section, onNavigate }: NavSectionProps) {
  return (
    <section>
      <h2 className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {section.label}
      </h2>

      <div className="space-y-1">
        {section.items.map((item) => (
          <NavItem
            key={item.id}
            label={item.label}
            href={item.href}
            icon={item.icon}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </section>
  );
}
