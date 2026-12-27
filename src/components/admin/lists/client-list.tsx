"use client";

import { ImageOff, Pencil } from "lucide-react";
import Image from "next/image";
import { AdminLink } from "@/components/admin/admin-link";
import { ListFrame } from "@/components/admin/lists/list-frame";
import { ShowSwitch } from "@/components/admin/lists/list-row";
import type { NoticeContent } from "@/components/admin/notice";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/config/admin";
import type { ClientSummary } from "@/lib/admin/queries";

/** Logos are recognised by eye, so they stand in a grid, whole and on white as on the website. On a phone in rows. */
export function ClientList({
  clients,
  initialNotice,
}: {
  clients: ClientSummary[];
  initialNotice: NoticeContent | null;
}) {
  return (
    <ListFrame
      table="clients"
      noun="client"
      items={clients}
      addHref={`${ADMIN_ROUTES.clients}/new`}
      initialNotice={initialNotice}
      orderHint="Visitors see the logos in this order."
      searchIn={(client) => `${client.name} ${client.detail ?? ""}`}
      orderAs="logos"
      pageSize={40}
    >
      {(shown, { change }) => (
        <ul className="grid gap-2.5 sm:grid-cols-2 sm:gap-3.5 md:grid-cols-3 xl:grid-cols-4 min-[84rem]:grid-cols-5">
          {shown.map((client) => (
            <ClientCard
              key={client.id}
              client={client}
              onChange={(isPublished) => change(client, isPublished)}
            />
          ))}
        </ul>
      )}
    </ListFrame>
  );
}

function ClientCard({
  client,
  onChange,
}: {
  client: ClientSummary;
  onChange: (isPublished: boolean) => void;
}) {
  const { id, name, detail, image, isPublished } = client;
  const href = `${ADMIN_ROUTES.clients}/${id}`;
  return (
    <li className="group admin-card relative flex items-center overflow-hidden sm:flex-col sm:items-stretch transition-shadow duration-150 hover:shadow-md">
      <div className="relative ml-3.5 h-14 w-24 shrink-0 max-[22.5rem]:w-16 sm:mx-4 sm:mt-4 sm:h-20 sm:w-auto">
        {image ? (
          <Image src={image.src} alt="" fill sizes="220px" className="object-contain" />
        ) : (
          <ImageOff aria-hidden className="absolute inset-0 m-auto size-6 text-slate" />
        )}
      </div>
      <div className="flex min-w-0 grow flex-col px-3.5 pt-2.5 pb-1.5 sm:pt-3 sm:pb-2">
        <h2 className="text-[1rem] leading-snug wrap-anywhere sm:text-center">
          <AdminLink
            href={href}
            className="transition-colors duration-150 group-hover:text-blue after:absolute after:inset-0"
          >
            {name}
          </AdminLink>
        </h2>
        {detail && <p className="text-sm text-slate sm:text-center">{detail}</p>}
        <div className="mt-auto sm:pt-2.5">
          <div className="flex items-center justify-between gap-1 sm:border-t sm:border-line sm:pt-1.5">
            <ShowSwitch name={name} isPublished={isPublished} onChange={onChange} className="md:w-auto" />
            <Button asChild variant="ghost" size="icon" className="relative z-10">
              <AdminLink href={href} aria-label={`Edit ${name}`} title={`Edit ${name}`}>
                <Pencil aria-hidden className="size-4!" />
              </AdminLink>
            </Button>
          </div>
        </div>
      </div>
    </li>
  );
}
