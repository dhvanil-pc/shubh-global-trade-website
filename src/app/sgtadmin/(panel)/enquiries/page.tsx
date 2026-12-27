import { Download } from "lucide-react";
import { redirect } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { EnquiryPanel } from "@/components/admin/enquiry-panel";
import { KeepFresh } from "@/components/admin/keep-fresh";
import { EnquiryList } from "@/components/admin/lists/enquiry-list";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { enquiriesFilePath, enquiriesPath, viewFrom, type SearchParams } from "@/lib/admin/enquiry-view";
import { countEnquiries, ENQUIRIES_PER_PAGE, findEnquiry, listEnquiries } from "@/lib/admin/queries";
import { getSettings } from "@/lib/site";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const search = await searchParams;
  const view = viewFrom(search);
  const [{ items, hasFollowUps, readAt }, counts, { companyName }, opened] = await Promise.all([
    listEnquiries(view),
    countEnquiries(view),
    getSettings(),
    view.open ? findEnquiry(view.open) : null,
  ]);
  // The last enquiry of a page can be deleted or change its status.
  if (items.length === 0 && view.page > 1) redirect(enquiriesPath({ ...view, page: 1 }));

  return (
    <>
      <KeepFresh readAt={readAt} />
      <AdminHeading
        title="Enquiries"
        intro="Questions and quote requests that visitors sent from your website."
      >
        {/* Without `download`, so that a login that has ended opens the login page instead of saving it. */}
        <Button asChild variant="outline" className="max-sm:w-full">
          <a href={enquiriesFilePath(view)} title="Saves the enquiries in this list as a file for Excel">
            <Download aria-hidden />
            Export CSV
          </a>
        </Button>
      </AdminHeading>
      {search.deleted && (
        <Alert role="status" variant="success" className="mb-4">
          The enquiry was deleted.
        </Alert>
      )}
      <EnquiryList
        view={view}
        items={items}
        counts={counts}
        pageSize={ENQUIRIES_PER_PAGE}
        companyName={companyName}
        readAt={readAt}
        canFollowUp={hasFollowUps}
        details={
          opened && {
            id: opened.enquiry.id,
            name: opened.enquiry.name,
            status: opened.enquiry.status,
            content: <EnquiryPanel {...opened} companyName={companyName} />,
          }
        }
      />
    </>
  );
}
