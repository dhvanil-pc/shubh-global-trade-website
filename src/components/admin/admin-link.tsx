"use client";

import Link from "next/link";
import { useState } from "react";

interface AdminLinkProps extends Omit<React.ComponentProps<typeof Link>, "prefetch"> {
  /** Loads the page at once, for the few links that are used most. */
  isAhead?: boolean;
}

/**
 * Loads an item's page as soon as the mouse, a finger or the keyboard reaches its link, so it is ready at the
 * click. Loading every item in a long list ahead of time would ask the database for too much.
 * Saving anything clears what was loaded ahead, so the panel never shows old data after a change.
 */
export function AdminLink({ isAhead = false, ...props }: AdminLinkProps) {
  const [isLikely, setIsLikely] = useState(false);
  const load = () => setIsLikely(true);
  return (
    <Link {...props} prefetch={isAhead || isLikely} onMouseEnter={load} onFocus={load} onTouchStart={load} />
  );
}
