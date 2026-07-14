import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { AdminAffiliateForm } from "@/components/admin-affiliate-form";
import { getProductWithPlatform } from "@/lib/affiliate/products";
import { DeleteAffiliateButton } from "@/components/delete-affiliate-button";

export default async function AdminAffiliateEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { id } = await params;
  const product = await getProductWithPlatform(parseInt(id, 10));
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <AdminAffiliateForm
        initial={product}
        isPendingQueue={product.status === "pending"}
      />
      <DeleteAffiliateButton id={product.id} />
    </div>
  );
}
