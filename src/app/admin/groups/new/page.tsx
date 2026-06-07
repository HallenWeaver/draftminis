import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminGroupForm } from "@/components/admin-group-form";

export const metadata = { title: "Add group" };

export default async function NewGroupPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Add collection group</h1>
      <AdminGroupForm />
    </div>
  );
}
