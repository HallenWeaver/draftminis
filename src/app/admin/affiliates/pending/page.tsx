import { redirect } from "next/navigation";

export default function AdminAffiliatesPendingRedirect() {
  redirect("/admin/affiliates?status=pending");
}
