import { ADMIN_NAME } from "@/config/admin";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { template: `%s | ${ADMIN_NAME}`, default: ADMIN_NAME },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-look min-h-dvh bg-canvas text-base">{children}</div>;
}
