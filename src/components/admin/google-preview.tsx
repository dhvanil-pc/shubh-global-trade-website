import { cn } from "@/lib/utils";

interface GooglePreviewProps {
  address: string;
  title: string;
  text: string;
  /** In a wide row. Elsewhere the title may take two lines, as Google shows it on a phone. */
  isWide?: boolean;
  className?: string;
}

/** "https://www.example.in/products/ro" as Google writes it: "www.example.in › products › ro". */
function asPath(address: string): string {
  if (!URL.canParse(address)) return address;
  const { host, pathname } = new URL(address);
  return [host, ...pathname.split("/").filter(Boolean)].join(" › ");
}

/** Roughly how a page looks in Google. Google can choose other words, and cuts off what is too long. */
export function GooglePreview({ address, title, text, isWide, className }: GooglePreviewProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="truncate text-sm text-slate">{asPath(address)}</p>
      <p
        className={cn("text-lg leading-snug font-medium text-blue", isWide ? "line-clamp-1" : "line-clamp-2")}
      >
        {title}
      </p>
      <p className={cn("mt-0.5 text-[0.9375rem] leading-snug", isWide ? "line-clamp-2" : "line-clamp-4")}>
        {text}
      </p>
    </div>
  );
}

/** For a box with a fixed limit: "45 of 200". Red once it is too long. */
export function LetterCount({ length, max }: { length: number; max: number }) {
  return (
    <p className={cn("text-sm", length > max ? "font-medium text-error" : "text-slate")}>
      <span className="figures">
        {length} of {max}
      </span>
      <span className="sr-only"> letters used</span>
    </p>
  );
}

interface LengthGuideProps {
  length: number;
  /** The length that works best in Google. It is advice, never a limit. */
  best: readonly [number, number];
}

/** How long a text for Google is, and in words whether that is a good length. */
export function LengthGuide({ length, best: [from, to] }: LengthGuideProps) {
  const words =
    length === 0
      ? `Best: ${from} to ${to} letters`
      : length < from
        ? `Short. Best: ${from} to ${to}`
        : length > to
          ? "Long. Google may cut it off"
          : "Good length";
  const isGood = length >= from && length <= to;
  return (
    <p className={cn("text-sm", isGood ? "text-green" : length > to ? "text-orange" : "text-slate")}>
      <span className="figures font-semibold">{length}</span>
      <span className="sr-only"> letters</span>
      <span aria-hidden> | </span>
      <span className="sr-only">. </span>
      {words}
    </p>
  );
}
