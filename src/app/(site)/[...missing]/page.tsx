import { notFound } from "next/navigation";

/** Unknown addresses use the site's own 404 page, with the normal header and footer. */
export default function MissingPage() {
  notFound();
}
