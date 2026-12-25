export const ENQUIRY_STATUSES = ["new", "contacted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

/** One message from a form on the website. Answers that were left empty are empty strings. */
export interface Enquiry {
  id: string;
  kind: "quote" | "contact";
  name: string;
  phone: string;
  email: string;
  company: string;
  item: string;
  capacity: string;
  location: string;
  message: string;
  status: EnquiryStatus;
  /** Only the admin sees this. */
  note: string;
  createdAt: string;
}

export type EnquirySummary = Pick<
  Enquiry,
  "id" | "kind" | "name" | "phone" | "item" | "location" | "status" | "createdAt"
>;
