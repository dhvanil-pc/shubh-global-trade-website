import { formatWhen } from "@/lib/admin/dates";
import type { PostState } from "@/types/blog";

/** What a post is once its switch is on or off. */
export const stateAfter = ({ isDue }: { isDue: boolean }, isPublished: boolean): PostState =>
  !isPublished ? "draft" : isDue ? "live" : "scheduled";

/** "Live since 31 Dec, 9:00 AM", "Goes live tomorrow, 9:00 AM" or "Not on the website". */
export function postDateText(state: PostState, publishAt: string | null): string {
  if (state === "draft" || !publishAt) return "Only you can see it";
  const when = formatWhen(publishAt).replace(/^(Today|Yesterday|Tomorrow)/, (day) => day.toLowerCase());
  return state === "scheduled" ? `Goes live ${when}` : `Live since ${when}`;
}
