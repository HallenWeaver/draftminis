import { redirect } from "next/navigation";

export default function AdminAffiliatesArchivedRedirect() {
  redirect("/admin/affiliates?status=archived");
}
