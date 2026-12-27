import { CallButton, WhatsAppButton } from "@/components/shared/call-buttons";
import { phoneRow, phoneRowButton } from "@/components/shared/contact-buttons";
import { homeContent } from "@/content/home";
import { getSettings } from "@/lib/site";
import { openingRows } from "@/lib/site/contact";
import { cn } from "@/lib/utils";

/** Beside a list of questions: a way to ask one that is not there, and when the shop is open. */
export async function AskUs({ nameAs: Name = "h3" }: { nameAs?: "h2" | "h3" }) {
  const { hours } = await getSettings();
  const { promptTitle, prompt, hoursLabel } = homeContent.faq;
  return (
    <div className="border-t-2 border-navy pt-4 md:pt-5">
      <Name className="text-title">{promptTitle}</Name>
      <p className="mt-2 max-w-[40ch] text-body-lg leading-normal text-ink">{prompt}</p>
      <div
        className={cn(
          "mt-5 grid gap-3 max-md:mt-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2",
          "max-sm:flex",
          phoneRow,
        )}
      >
        <CallButton isShort="phone" size="lg" className={phoneRowButton} />
        <WhatsAppButton size="lg" className={phoneRowButton} />
      </div>
      <dl className="mt-6 text-[0.9375rem] md:text-base">
        <dt className="font-semibold text-navy">{hoursLabel}</dt>
        {openingRows(hours).map((row) => (
          <dd key={row.label} className="flex flex-wrap justify-between gap-x-4 border-b border-line py-2">
            <span className="text-slate">{row.label}</span>
            <span className="text-ink tabular-nums">{row.display}</span>
          </dd>
        ))}
      </dl>
    </div>
  );
}
