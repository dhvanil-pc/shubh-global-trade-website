import type { Page } from "@playwright/test";

/** Everything on the page that is too wide, cut off, too small to read or too small to press. */
export function findProblems(page: Page) {
  return page.evaluate(() => {
    const problems: string[] = [];
    const isShown = (element: Element) => {
      const { width, height } = element.getBoundingClientRect();
      return width > 1 && height > 1 && getComputedStyle(element).visibility !== "hidden";
    };
    const nameOf = (element: Element) =>
      (element.getAttribute("aria-label") ?? element.textContent ?? "").trim().slice(0, 40);

    if (document.documentElement.scrollWidth > window.innerWidth) problems.push("scrolls sideways");

    // Links in running text and names that repeat a button are exempt; everything else needs 44px.
    const isExempt = (element: Element) =>
      element.closest("p, h2, h3, article li, .sr-only, [aria-hidden=true], [inert]") ||
      element.classList.contains("sr-only");
    for (const control of document.querySelectorAll("a, button, summary, input, select, textarea")) {
      if (!isShown(control) || isExempt(control)) continue;
      const { height } = (control.closest("label") ?? control).getBoundingClientRect();
      if (height < 43.5) problems.push(`hard to press (${Math.round(height)}px): ${nameOf(control)}`);
    }

    // A card that hides what is too wide makes the page look fine while its last button is cut.
    for (const control of document.querySelectorAll("a, button, select")) {
      if (!isShown(control) || isExempt(control)) continue;
      const { right } = control.getBoundingClientRect();
      for (let box = control.parentElement; box && box !== document.body; box = box.parentElement) {
        const { overflowX } = getComputedStyle(box);
        if (overflowX === "auto" || overflowX === "scroll") break;
        if (overflowX !== "visible" && right > box.getBoundingClientRect().right + 1)
          problems.push(`cut off at the right: ${nameOf(control)}`);
      }
    }

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement!;
      if (!walker.currentNode.textContent!.trim() || !isShown(parent)) continue;
      if (parent.closest("svg, script, style, noscript, .sr-only")) continue;
      const size = parseFloat(getComputedStyle(parent).fontSize);
      if (size < 13.9) problems.push(`hard to read (${size}px): ${nameOf(parent)}`);
    }
    return [...new Set(problems)];
  });
}
