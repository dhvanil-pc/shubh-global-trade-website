import { OPTIONAL_MENUS } from "@/config/admin";
import { Switch } from "@/components/ui/switch";

interface MenusFieldProps {
  /** Addresses of the menus that are turned off. */
  hidden: string[];
  onChange: (hidden: string[]) => void;
}

/** One row for each menu of the admin panel, in the order of the menu: shown or hidden. */
export function MenusField({ hidden, onChange }: MenusFieldProps) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {OPTIONAL_MENUS.map(({ href, label }) => {
        const isShown = !hidden.includes(href);
        return (
          <li key={href}>
            <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-control border border-line px-3.5 transition-colors duration-150 hover:bg-canvas">
              <span aria-hidden>
                <span className="font-semibold text-navy">{label}</span>
                {!isShown && <span className="ml-2.5 text-slate">Hidden</span>}
              </span>
              <Switch
                checked={isShown}
                onCheckedChange={(show) =>
                  onChange(show ? hidden.filter((entry) => entry !== href) : [...hidden, href])
                }
                aria-label={`Show ${label} in the menu`}
                size="sm"
              />
            </label>
          </li>
        );
      })}
    </ul>
  );
}
