import { CallButton } from "@/components/shared/call-buttons";
import { QuoteButton } from "@/components/shared/contact-buttons";

export function EmptyCatalog({ what }: { what: "products" | "services" }) {
  return (
    <div className="rounded-card border border-line bg-mist p-6 md:p-8">
      <p className="text-lede">No {what} are listed at the moment. Tell us what you need and we will help.</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <QuoteButton />
        <CallButton />
      </div>
    </div>
  );
}
