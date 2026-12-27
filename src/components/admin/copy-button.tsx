"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { useNotice } from "@/components/admin/notice-area";
import { Button } from "@/components/ui/button";

/** Copies a phone number or email address. The icon turns into a tick for two seconds. */
export function CopyButton({ value, what }: { value: string; what: string }) {
  const [isCopied, setIsCopied] = useState(false);
  const setNotice = useNotice();

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
    } catch {
      setNotice({ ok: false, text: `Your browser did not allow copying. Select the ${what} and copy it.` });
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Copy ${what}`}
        title={`Copy ${what}`}
        onClick={copy}
      >
        {isCopied ? <Check aria-hidden className="text-green" /> : <Copy aria-hidden />}
      </Button>
      <span role="status" className="sr-only">
        {isCopied && `The ${what} is copied.`}
      </span>
    </>
  );
}
