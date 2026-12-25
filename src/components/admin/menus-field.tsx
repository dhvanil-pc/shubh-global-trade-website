import { Switch } from "@/components/ui/switch";
import { OPTIONAL_MENUS } from "@/config/navigation";

interface MenusFieldProps {
  /** Addresses of the menus that are turned off. */
  hidden: string[];
  onChange: (hidden: string[]) => void;
}

/** One row for each menu of the admin panel, in the order of the menu: shown or hidden. */
export function MenusField({ hidden, onChange }: MenusFieldProps) {
  return (
    <ul className="grid gap-x-10 border-t-2 border-navy sm:grid-cols-2">
      {OPTIONAL_MENUS.map(({ href, label }) => {
        const isShown = !hidden.includes(href);
        return (
          <li key={href} className="border-b border-line">
            <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4">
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
              />
            </label>
          </li>
        );
      })}
    </ul>
  );
}
