"use client";

import { Pencil } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { GooglePreview } from "@/components/admin/google-preview";
import { Notice, type NoticeContent } from "@/components/admin/notice";
import { Panel } from "@/components/admin/panel";
import { ItemSeoForm, PageSeoForm, WebsiteSeoForm } from "@/components/admin/seo-forms";
import { Button } from "@/components/ui/button";
import { absoluteUrl, productPath, servicePath } from "@/config/routes";
import type { ItemSeo } from "@/lib/admin/queries";
import type { PageSeo, WebsiteSeo } from "@/types/site";

export interface NamedPage extends PageSeo {
  name: string;
}

interface SeoManagerProps {
  pages: NamedPage[];
  products: ItemSeo[];
  services: ItemSeo[];
  website: WebsiteSeo;
  companyName: string;
}

const PARTS = [
  { key: "pages", label: "Pages" },
  { key: "products", label: "Products" },
  { key: "services", label: "Services" },
  { key: "website", label: "Website" },
] as const;

const ITEM_PARTS = {
  products: { pathOf: productPath, none: "There are no products yet." },
  services: { pathOf: servicePath, none: "There are no services yet." },
};

/** Everything search engines and shared links show, in four parts. One thing is open for editing at a time. */
export function SeoManager({ pages, products, services, website, companyName }: SeoManagerProps) {
  const [part, setPart] = useState<(typeof PARTS)[number]["key"]>("pages");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<NoticeContent | null>(null);

  /** What every panel needs: is it open, and the button that opens it. */
  const panel = (key: string, name: string) => ({
    isOpen: openKey === key,
    action: openKey !== key && (
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="px-4"
        aria-label={`Edit ${name}`}
        // One form at a time, so typed words are never lost by opening another.
        disabled={openKey !== null}
        onClick={() => setOpenKey(key)}
      >
        <Pencil aria-hidden />
        Edit
      </Button>
    ),
    onClose: (isSaved: boolean) => {
      setOpenKey(null);
      if (isSaved) setNotice({ ok: true, text: `${name} is saved.` });
    },
  });

  const items = part === "products" ? products : part === "services" ? services : null;
  const websitePanel = panel("website", "Website");

  return (
    <>
      <div
        role="group"
        aria-label="What to change"
        className="mb-3 flex rounded-control border border-line bg-white p-0.5 sm:w-fit md:mb-5"
      >
        {PARTS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={part === key}
            disabled={openKey !== null && part !== key}
            onClick={() => setPart(key)}
            className="min-h-11 grow rounded-[4px] px-1 text-[0.9375rem] font-semibold text-navy hover:bg-mist disabled:opacity-50 aria-pressed:bg-navy aria-pressed:text-white sm:px-4 sm:text-base"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-3 md:space-y-5">
        {part === "pages" &&
          pages.map((page) => {
            const { isOpen, action, onClose } = panel(page.path, page.name);
            return (
              <Panel key={page.path} title={page.name} action={action}>
                {isOpen ? (
                  <PageSeoForm page={page} onClose={onClose} />
                ) : (
                  <GooglePreview
                    address={absoluteUrl(page.path)}
                    title={page.title}
                    text={page.description}
                  />
                )}
              </Panel>
            );
          })}

        {items?.length === 0 && part !== "pages" && part !== "website" && (
          <p className="admin-card p-6">{ITEM_PARTS[part].none}</p>
        )}
        {(part === "products" || part === "services") &&
          items?.map((item) => {
            const { isOpen, action, onClose } = panel(item.id, item.name);
            const address = absoluteUrl(ITEM_PARTS[part].pathOf(item.slug));
            return (
              <Panel
                key={item.id}
                title={item.name}
                hint={item.isPublished ? undefined : "Hidden now, so Google does not show it."}
                action={action}
              >
                {isOpen ? (
                  <ItemSeoForm
                    table={part}
                    item={item}
                    address={address}
                    companyName={companyName}
                    onClose={onClose}
                  />
                ) : (
                  <GooglePreview
                    address={address}
                    title={item.title || `${item.name} | ${companyName}`}
                    text={item.description || item.subtitle}
                  />
                )}
              </Panel>
            );
          })}

        {part === "website" && (
          <Panel
            title="Whole website"
            hint="The picture people see when a link is shared, and the codes of Google and Bing."
            action={websitePanel.action}
          >
            {websitePanel.isOpen ? (
              <WebsiteSeoForm website={website} onClose={websitePanel.onClose} />
            ) : (
              <WebsiteSummary website={website} />
            )}
          </Panel>
        )}
      </div>
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}

function WebsiteSummary({ website }: { website: WebsiteSeo }) {
  const { src, width, height } = website.shareImage ?? {
    src: "/images/brand/share.jpg",
    width: 1200,
    height: 630,
  };
  const rows = [
    { label: "Google Search Console", code: website.googleCode },
    { label: "Bing Webmaster Tools", code: website.bingCode },
  ];
  return (
    <div className="grid gap-5 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-7">
      <Image
        src={src}
        alt="The share picture now"
        width={width}
        height={height}
        sizes="(min-width: 768px) 288px, 90vw"
        className="h-auto max-h-60 w-auto max-w-full rounded-control"
      />
      <dl className="self-start border-t-2 border-navy">
        {rows.map(({ label, code }) => (
          <div
            key={label}
            className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-3"
          >
            <dt>{label}</dt>
            <dd className={code ? "font-semibold text-blue" : "text-slate"}>
              {code ? "Code added" : "No code yet"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
