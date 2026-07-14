import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminAffiliatesList } from "@/components/admin-affiliates-list";

export default async function AdminAffiliatesPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  return (
    <Suspense fallback={<p>Loading…</p>}>
      <AdminAffiliatesList title="Affiliate products" defaultStatus="approved" />
    </Suspense>
  );
}
