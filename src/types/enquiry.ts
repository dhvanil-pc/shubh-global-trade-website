export const ENQUIRY_STATUSES = ["new", "contacted", "follow_up", "closed"] as const;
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
  /** When to talk to them again. It counts only while the status is "follow_up". */
  followUpAt: string | null;
  followUpNote: string;
  createdAt: string;
}

export type EnquirySummary = Pick<
  Enquiry,
  | "id"
  | "kind"
  | "name"
  | "phone"
  | "email"
  | "item"
  | "capacity"
  | "location"
  | "status"
  | "followUpAt"
  | "createdAt"
>;

/** Only the admin sees these. */
export interface EnquiryNote {
  id: string;
  text: string;
  created_at: string;
  updated_at: string;
}

/** One line of the history. The database writes it itself when something is saved. */
export interface EnquiryEvent {
  id: number;
  kind:
    | "status"
    | "note_added"
    | "note_edited"
    | "note_deleted"
    | "follow_up_set"
    | "follow_up_moved"
    | "follow_up_removed";
  /** The new status, or the time of the follow-up. */
  detail: string;
  created_at: string;
}

type Neighbour = Pick<Enquiry, "id" | "name"> | null;

export interface EnquiryDetails {
  enquiry: Enquiry;
  /** The enquiries beside it in the list, which starts with the newest. */
  previous: Neighbour;
  next: Neighbour;
  /** Null until the newest version of supabase/1_schema.sql is in place. */
  record: { notes: EnquiryNote[]; events: EnquiryEvent[] } | null;
}
