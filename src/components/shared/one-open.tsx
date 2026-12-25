"use client";

/** A little longer than the opening in globals.css. */
const OPENING_MS = 270;

/**
 * Around rows that share a `name`, of which the browser keeps one open. Closing a row above moves
 * everything below it up; this holds the pressed row where it was, so it never slips off a phone screen.
 */
export function OneOpen({ children, ...props }: React.ComponentProps<"div">) {
  function holdInPlace(event: React.MouseEvent<HTMLElement>) {
    const row = (event.target as Element).closest("summary");
    if (!row) return;
    const top = row.getBoundingClientRect().top;
    const end = performance.now() + OPENING_MS;
    let isHeld = true;
    /** The visitor scrolls: from here the page is theirs. */
    const release = () => (isHeld = false);
    window.addEventListener("wheel", release, { once: true, passive: true });
    window.addEventListener("touchmove", release, { once: true, passive: true });
    const hold = () => {
      if (!isHeld) return;
      const moved = row.getBoundingClientRect().top - top;
      if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, behavior: "instant" });
      if (performance.now() < end) requestAnimationFrame(hold);
      else release();
    };
    requestAnimationFrame(hold);
  }

  return (
    <div onClick={holdInPlace} {...props}>
      {children}
    </div>
  );
}
