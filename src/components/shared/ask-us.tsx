import { CallButton, WhatsAppButton } from "@/components/shared/call-buttons";
import { phoneRow, phoneRowButton } from "@/components/shared/contact-buttons";
import { homeContent } from "@/content/home";
import { getSettings } from "@/lib/site";
import { openingRows } from "@/lib/site/contact";
import { cn } from "@/lib/utils";

interface AskUsProps {
  nameAs?: "h2" | "h3";
  /** A navy panel instead of a line above. */
  isOnNavy?: boolean;
  /** Without the opening hours, where it stands inside a text. */
  isShort?: boolean;
}

/** Beside a list of questions: a way to ask one that is not there, and when the shop is open. */
export async function AskUs({ nameAs: Name = "h3", isOnNavy, isShort }: AskUsProps) {
  const { hours } = await getSettings();
  const { promptTitle, prompt, hoursLabel } = homeContent.faq;
  return (
    <div
      className={
        isOnNavy
          ? "on-navy rounded-raised bg-navy-services p-[min(1.25rem,5.2vw)] md:p-7"
          : "border-t-2 border-navy pt-4 md:pt-5"
      }
    >
      <Name className="text-title">{promptTitle}</Name>
      <p className="mt-2 max-w-[40ch] text-body-lg leading-normal text-ink in-[.on-navy]:text-sky">
        {prompt}
      </p>
      <div
        className={cn(
          "mt-5 grid gap-3 max-md:mt-4 sm:grid-cols-2 lg:grid-cols-1",
          /* The number needs more room than "WhatsApp us". */
          !isOnNavy && "xl:grid-cols-[auto_minmax(0,1fr)]",
          "max-sm:flex",
          phoneRow,
        )}
      >
        <CallButton
          isShort="phone"
          size="lg"
          variant={isOnNavy ? "inverse" : "outline"}
          className={phoneRowButton}
        />
        <WhatsAppButton
          size="lg"
          variant={isOnNavy ? "outline-inverse" : "outline"}
          className={phoneRowButton}
        />
      </div>
      {!isShort && (
        <dl className="mt-6 text-[0.9375rem] md:text-base">
          <dt className="font-semibold text-navy in-[.on-navy]:text-white">{hoursLabel}</dt>
          {openingRows(hours).map((row) => (
            <dd
              key={row.label}
              className="flex flex-wrap justify-between gap-x-4 border-b border-line py-2 in-[.on-navy]:border-sky/30"
            >
              <span className="text-slate in-[.on-navy]:text-sky">{row.label}</span>
              <span className="text-ink tabular-nums in-[.on-navy]:text-white">{row.display}</span>
            </dd>
          ))}
        </dl>
      )}
    </div>
  );
}
