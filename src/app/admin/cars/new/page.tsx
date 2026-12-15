import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminCarForm } from "@/components/admin-car-form";
import { listBodyTypeNames } from "@/lib/body-types.server";
import { listCarColorKeys } from "@/lib/car-colors.server";
import { listDiecastBrandNames } from "@/lib/diecast-brands.server";

export const metadata = { title: "Add car" };

export default async function NewCarPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  const [bodyTypes, diecastBrands, colorKeys] = await Promise.all([
    listBodyTypeNames(),
    listDiecastBrandNames(),
    listCarColorKeys(),
  ]);
  return (
    <div>
      <h1 className="mb-6 text-2xl font-medium">Add car</h1>
      <AdminCarForm
        bodyTypes={bodyTypes}
        diecastBrands={diecastBrands}
        colorKeys={colorKeys}
      />
    </div>
  );
}
