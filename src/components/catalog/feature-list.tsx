import {
  Activity,
  ArrowLeftRight,
  BellRing,
  Cpu,
  Cylinder,
  Droplet,
  Filter,
  Flame,
  Layers,
  Minimize2,
  PanelBottom,
  Percent,
  Power,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Utensils,
  Wifi,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

/** The first words found decide the icon; a feature with none of them gets a drop of water. */
const ICONS: [RegExp, LucideIcon][] = [
  [/remote/i, Wifi],
  [/monitor|alert/i, Activity],
  [/indicator/i, BellRing],
  [/shut/i, Power],
  [/regeneration/i, RefreshCw],
  [/ion exchange/i, ArrowLeftRight],
  [/boiler/i, Flame],
  [/plc|automat/i, Cpu],
  [/customis|control|valve/i, SlidersHorizontal],
  [/recovery|saving technology/i, Percent],
  [/tank/i, Cylinder],
  [/counter/i, PanelBottom],
  [/filt|stage|membrane|remove/i, Filter],
  [/energy|power/i, Zap],
  [/mainten|service|access/i, Wrench],
  [/compact|space/i, Minimize2],
  [/protect|safe|scale/i, ShieldCheck],
  [/food/i, Utensils],
  [/steel|material|construction/i, Layers],
];

/** "Name: what it does for you". The part after the colon is optional. */
export function splitFeature(line: string) {
  const at = line.indexOf(":");
  return at < 0
    ? { title: line, text: "" }
    : { title: line.slice(0, at).trim(), text: line.slice(at + 1).trim() };
}

export function FeatureList({ features }: { features: string[] }) {
  return (
    <ul className="grid gap-x-6 sm:grid-cols-2">
      {features.map((line) => {
        const { title, text } = splitFeature(line);
        const Icon = ICONS.find(([words]) => words.test(title))?.[1] ?? Droplet;
        return (
          <li key={line} className="flex gap-3.5 border-t border-line py-3 in-[.on-navy]:border-sky/30">
            <Icon aria-hidden className="size-6 shrink-0 stroke-[1.75] text-blue in-[.on-navy]:text-sky" />
            <div>
              <h3 className="text-lede leading-6 font-semibold text-navy in-[.on-navy]:text-white">
                {title}
              </h3>
              {text && <p className="mt-1 text-ink in-[.on-navy]:text-sky">{text}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
