import { redirect } from "next/navigation";
import { ROUTES } from "@/config/routes";

export default function AdminHome() {
  redirect(ROUTES.adminProducts);
}
