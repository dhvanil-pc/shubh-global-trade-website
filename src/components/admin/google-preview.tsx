interface GooglePreviewProps {
  address: string;
  title: string;
  text: string;
}

/** Roughly how a page looks in Google. Google can choose other words. */
export function GooglePreview({ address, title, text }: GooglePreviewProps) {
  return (
    <>
      <p className="text-sm break-all text-ink">{address}</p>
      <p className="mt-0.5 line-clamp-1 text-xl text-blue">{title}</p>
      <p className="mt-0.5 line-clamp-2 text-[0.9375rem]">{text}</p>
    </>
  );
}

/** Google cuts off what is longer. */
export function LetterCount({ length, max }: { length: number; max: number }) {
  return (
    <p className={length > max ? "text-sm font-medium text-error" : "text-sm text-slate"}>
      <span className="figures">{length}</span> of {max} letters used
    </p>
  );
}
