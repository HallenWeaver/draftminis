import { redirect } from "next/navigation";

export default function AdminAffiliatesRejectedRedirect() {
  redirect("/admin/affiliates?status=rejected");
}
