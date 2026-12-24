"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Starts the drawings marked with `data-animate` (capacity bars, the pipe) when they come into view.
 * Only drawings still below the screen are reset, and only once this code is running,
 * so without JavaScript or with reduced motion they are simply shown finished.
 */
export function InViewObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.animate = "shown";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -35% 0px" },
    );

    for (const element of document.querySelectorAll<HTMLElement>("[data-animate]")) {
      if (element.dataset.animate === "shown") continue;
      if (element.getBoundingClientRect().top < window.innerHeight) continue;
      element.dataset.animate = "waiting";
      observer.observe(element);
    }
    return () => observer.disconnect();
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
