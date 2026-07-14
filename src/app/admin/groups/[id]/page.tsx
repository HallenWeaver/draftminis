import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { AdminGroupForm } from "@/components/admin-group-form";
import { AdminPhotoUpload } from "@/components/admin-photo-upload";
import { AdminGroupMembers } from "@/components/admin-group-members";
import { getGroupWithDetails } from "@/lib/groups";
import { listDiecastBrandNames } from "@/lib/diecast-brands.server";
import { AdminDeleteButton } from "@/components/admin-delete-button";

export default async function EditGroupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  const { id } = await params;
  const groupId = parseInt(id, 10);
  const group = await getGroupWithDetails(groupId);
  if (!group) notFound();

  const [allCars, diecastBrands] = await Promise.all([
    db
      .select({ id: cars.id, make: cars.make, model: cars.model })
      .from(cars)
      .orderBy(asc(cars.make)),
    listDiecastBrandNames(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Edit {group.name}</h1>
        <AdminDeleteButton
          confirm="Delete this group? Cars will not be deleted."
          endpoint={`/api/groups/${groupId}`}
          redirectTo="/admin/groups"
          label="Delete group"
        />
      </div>
      <AdminGroupForm
        diecastBrands={diecastBrands}
        initial={{
          id: group.id,
          name: group.name,
          groupType: group.groupType,
          diecastBrand: group.diecastBrand,
          releaseYear: group.releaseYear,
          notes: group.notes,
        }}
      />
      <section>
        <h2 className="mb-4 font-semibold">Member cars</h2>
        <AdminGroupMembers
          groupId={groupId}
          members={group.cars.map((c) => ({
            id: c.id,
            make: c.make,
            model: c.model,
          }))}
          allCars={allCars}
        />
      </section>
      <section>
        <h2 className="mb-4 font-semibold">Photos</h2>
        <AdminPhotoUpload
          entity="groups"
          entityId={groupId}
          photos={group.photos.map((p) => ({
            id: p.id,
            url: p.url,
            thumbnailUrl: p.thumbnailUrl,
            sortOrder: p.sortOrder,
          }))}
        />
      </section>
    </div>
  );
}
