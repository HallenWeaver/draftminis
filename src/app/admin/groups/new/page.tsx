import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminGroupForm } from "@/components/admin-group-form";
import { listDiecastBrandNames } from "@/lib/diecast-brands.server";

export const metadata = { title: "Add group" };

export default async function NewGroupPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  const diecastBrands = await listDiecastBrandNames();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-medium">Add collection group</h1>
      <AdminGroupForm diecastBrands={diecastBrands} />
    </div>
  );
}
