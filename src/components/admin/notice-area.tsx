"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Notice, type NoticeContent } from "@/components/admin/notice";

const NoticeContext = createContext<(notice: NoticeContent | null) => void>(() => {});

/** Says what just happened, for the parts of a page that share one `NoticeArea`. */
export const useNotice = () => useContext(NoticeContext);

/** One message for a page with several small forms, so that two never lie over each other. */
export function NoticeArea({ children }: { children: React.ReactNode }) {
  const [notice, setNotice] = useState<NoticeContent | null>(null);

  /** On a low window the message lies over the form, so it goes when the owner starts to write. */
  useEffect(() => {
    if (!notice) return;
    const close = ({ target }: FocusEvent) =>
      (target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement) && setNotice(null);
    document.addEventListener("focusin", close);
    return () => document.removeEventListener("focusin", close);
  }, [notice]);

  return (
    <NoticeContext value={setNotice}>
      {children}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </NoticeContext>
  );
}
