"use client";

import { ListFrame } from "@/components/admin/lists/list-frame";
import { ItemRow, RowList, Thumbnail } from "@/components/admin/lists/list-row";
import type { NoticeContent } from "@/components/admin/notice";
import { ADMIN_ROUTES } from "@/config/admin";
import { servicePath } from "@/config/routes";
import type { ServiceSummary } from "@/lib/admin/queries";

/** Services have no category or size, so a wider picture and two lines of the text take their place. */
export function ServiceList({
  services,
  initialNotice,
}: {
  services: ServiceSummary[];
  initialNotice: NoticeContent | null;
}) {
  return (
    <ListFrame
      table="services"
      noun="service"
      items={services}
      addHref={`${ADMIN_ROUTES.services}/new`}
      initialNotice={initialNotice}
      orderHint="Visitors see the services in this order on your homepage and on the Services page."
      searchIn={(service) => `${service.name} ${service.shortDescription}`}
    >
      {(shown, { change }) => (
        <RowList>
          {shown.map((service) => (
            <ItemRow
              key={service.id}
              name={service.name}
              editHref={`${ADMIN_ROUTES.services}/${service.slug}`}
              publicHref={servicePath(service.slug)}
              thumbnail={<Thumbnail image={service.image} className="sm:h-16 sm:w-24" />}
              isPublished={service.isPublished}
              onChange={(isPublished) => change(service, isPublished)}
              detail={
                <p className="mt-0.5 line-clamp-2 max-w-[70ch] leading-snug text-slate">
                  {service.shortDescription}
                </p>
              }
            />
          ))}
        </RowList>
      )}
    </ListFrame>
  );
}
