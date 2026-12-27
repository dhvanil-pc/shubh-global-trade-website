"use client";

import { useState } from "react";

interface Tip {
  text: string;
  top: number;
  left: number;
}

/**
 * The name of an icon in the small menu. Anything inside with `data-tip` gets one, for the pointer and for the
 * keyboard; with `data-tip-always` also while the menu is wide. It is only for the eye: every icon carries its name for screen readers already.
 */
export function useMenuTip() {
  const [tip, setTip] = useState<Tip | null>(null);

  function show(event: React.SyntheticEvent) {
    const target = event.target as Element;
    const place = target.closest<HTMLElement>("[data-tip]");
    if (!place || !(place.closest("[data-small]") || place.dataset.tipAlways)) return setTip(null);
    const { top, height, right } = place.getBoundingClientRect();
    setTip({ text: place.dataset.tip ?? "", top: top + height / 2, left: right + 14 });
  }
  const hide = () => setTip(null);
  return [
    tip,
    { onMouseOver: show, onMouseLeave: hide, onFocus: show, onBlur: hide, onClick: hide },
  ] as const;
}

export function MenuTip({ tip }: { tip: Tip | null }) {
  if (!tip) return null;
  return (
    <span
      aria-hidden
      style={{ top: tip.top, left: tip.left }}
      className="status-in pointer-events-none fixed z-50 -translate-y-1/2 rounded-control bg-deep px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-white shadow-raised max-lg:hidden"
    >
      {tip.text}
    </span>
  );
}
