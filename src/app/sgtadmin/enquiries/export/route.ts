import { STATUS_LABELS } from "@/components/admin/enquiry-badge";
import { toCsv } from "@/lib/admin/csv";
import { toFields } from "@/lib/admin/dates";
import { enquiryLinks } from "@/lib/admin/enquiry-links";
import { viewFrom } from "@/lib/admin/enquiry-view";
import { allEnquiries } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/require-admin";

const HEADINGS = [
  "Received",
  "Name",
  "Phone",
  "Email",
  "Company",
  "Product or service",
  "Capacity",
  "Location",
  "Message",
  "Status",
  "Follow-up",
];

/** Date and time as a spreadsheet reads them, in Indian time. */
function stamp(iso: string) {
  const { date, time } = toFields(iso);
  return `${date} ${time}`;
}

/**
 * The enquiries of the list, on all its pages, as a file for Excel or Google Sheets. Admins only, never kept
 * anywhere on the way. The internal notes stay in the panel, because a file is easily passed on.
 */
export async function GET(request: Request) {
  await requireAdmin();
  const search = Object.fromEntries(new URL(request.url).searchParams);
  const enquiries = await allEnquiries(viewFrom(search));
  const rows = enquiries.map((enquiry) => [
    stamp(enquiry.createdAt),
    enquiry.name,
    /\d/.test(enquiry.phone) ? enquiryLinks(enquiry, "").number : enquiry.phone,
    enquiry.email,
    enquiry.company,
    enquiry.item || (enquiry.kind === "quote" ? "Quote request" : "Message from the contact page"),
    enquiry.capacity,
    enquiry.location,
    enquiry.message,
    STATUS_LABELS[enquiry.status],
    enquiry.status === "follow_up" && enquiry.followUpAt ? stamp(enquiry.followUpAt) : "",
  ]);
  const today = toFields(new Date().toISOString()).date;
  return new Response(toCsv([HEADINGS, ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="enquiries-${today}.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
