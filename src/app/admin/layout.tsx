import type { Metadata } from "next";
import { ADMIN_NAME } from "@/config/navigation";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { template: `%s | ${ADMIN_NAME}`, default: ADMIN_NAME },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-mist text-base">{children}</div>;
}
