import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminAffiliateForm } from "@/components/admin-affiliate-form";

export default async function AdminAffiliateNewPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  return <AdminAffiliateForm />;
}
