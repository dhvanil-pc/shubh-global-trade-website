"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function watch(kind: "animate" | "reveal", bottomMargin: string) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset[kind] = "shown";
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: `0px 0px ${bottomMargin} 0px` },
  );
  for (const element of document.querySelectorAll<HTMLElement>(`[data-${kind}]`)) {
    if (element.dataset[kind] === "shown") continue;
    if (element.getBoundingClientRect().top < window.innerHeight) continue;
    element.dataset[kind] = "waiting";
    observer.observe(element);
  }
  return observer;
}

/**
 * Starts what is marked when it comes into view: the drawings with `data-animate` (capacity bars, the pipe)
 * and the blocks with `data-reveal`, which rise into place. Only what is still below the screen is reset,
 * and only once this code is running, so without JavaScript or with reduced motion everything is simply there.
 */
export function InViewObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // A drawing starts when it is well on the screen; a block as soon as its edge shows.
    const observers = [watch("animate", "-35%"), watch("reveal", "-6%")];
    return () => observers.forEach((observer) => observer.disconnect());
  }, [pathname]);

  /** On phones the Call and WhatsApp bar steps aside while a form is on the screen, so it covers no field. */
  useEffect(() => {
    const form = document.querySelector("[data-clear-contact-bar]");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => {
      document.body.toggleAttribute("data-form-in-view", entry.isIntersecting);
    });
    observer.observe(form);
    return () => {
      observer.disconnect();
      document.body.removeAttribute("data-form-in-view");
    };
  }, [pathname]);

  return null;
}
