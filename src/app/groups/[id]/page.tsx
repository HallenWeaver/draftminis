import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronLeft, Package } from "lucide-react";
import { getGroupWithDetails } from "@/lib/groups";
import { CarCard } from "@/components/car-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TYPE_LABELS: Record<string, string> = {
  pack: "Pack",
  bundle: "Bundle",
  theme_set: "Theme set",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const group = await getGroupWithDetails(parseInt(id, 10));
  if (!group) return { title: "Group not found" };
  return { title: group.name };
}

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const group = await getGroupWithDetails(parseInt(id, 10));
  if (!group) notFound();

  return (
    <article className="space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to collection
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
        <section className="space-y-8">
          {group.photos.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {group.photos.map((p) => (
                <div
                  key={p.id}
                  className="relative aspect-video overflow-hidden rounded-[var(--radius)] border border-border"
                >
                  <Image
                    src={p.url}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 50vw, 400px"
                    unoptimized
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex aspect-video max-w-md items-center justify-center rounded-[var(--radius)] border border-dashed border-border bg-secondary/50">
              <Package className="h-16 w-16 text-muted-foreground/40" />
            </div>
          )}

          <section>
            <h2 className="font-heading mb-4 text-xl font-semibold">
              Cars in this group
            </h2>
            {group.cars.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {group.cars.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No cars linked to this group yet.
              </p>
            )}
          </section>
        </section>

        <Card className="lg:sticky lg:top-24">
          <CardHeader>
            <Badge className="w-fit">{TYPE_LABELS[group.groupType]}</Badge>
            <p className="text-sm text-muted-foreground">{group.diecastBrand}</p>
            <CardTitle className="text-2xl">{group.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {group.releaseYear && (
              <dl>
                <div className="grid grid-cols-[auto_1fr] gap-x-4 border-b border-border py-2">
                  <dt className="text-sm text-muted-foreground">Release year</dt>
                  <dd className="text-sm">{group.releaseYear}</dd>
                </div>
              </dl>
            )}
            {group.notes && (
              <p className="text-sm text-muted-foreground">{group.notes}</p>
            )}
            <p className="text-sm text-muted-foreground">
              {group.cars.length} car{group.cars.length !== 1 ? "s" : ""} in
              this group
            </p>
          </CardContent>
        </Card>
      </div>
    </article>
  );
}
