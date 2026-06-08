import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Car } from "lucide-react";
import { getCarWithPhotos } from "@/lib/cars";
import { groupTypeLabel } from "@/lib/group-types";
import { buildShareMetadata } from "@/lib/metadata";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PhotoLightbox } from "@/components/photo-lightbox";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const car = await getCarWithPhotos(parseInt(id, 10));
  if (!car) return { title: "Car not found" };

  const title = `${car.make} ${car.model}`;
  const description = [
    car.diecastBrand,
    `${car.make} ${car.model}`,
    car.productSeries,
    car.color,
  ]
    .filter(Boolean)
    .join(" · ");

  return buildShareMetadata({
    title,
    description,
    path: `/cars/${id}`,
    imagePath: car.photos[0]?.url ?? null,
  });
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="col-span-2 grid grid-cols-subgrid gap-x-4 border-b border-border py-2 last:border-b-0">
      <dt className="text-left text-sm text-muted-foreground">{label}</dt>
      <dd className="text-left text-sm">{value}</dd>
    </div>
  );
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const car = await getCarWithPhotos(parseInt(id, 10));
  if (!car) notFound();

  const metaRows = [
    car.productSeries && { label: "Product series", value: car.productSeries },
    car.color && { label: "Color", value: car.color },
    car.bodyType && { label: "Body type", value: car.bodyType },
    car.releaseYear && { label: "Release year", value: car.releaseYear },
    car.acquiredYear && {
      label: "In collection since",
      value: car.acquiredYear,
    },
    car.scale && { label: "Scale", value: car.scale },
    car.castingName && { label: "Casting", value: car.castingName },
  ].filter(Boolean) as { label: string; value: React.ReactNode }[];

  const galleryPhotos = car.photos.map((p) => ({
    id: p.id,
    url: p.url,
    alt: `${car.make} ${car.model}`,
  }));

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
        <section className="space-y-4">
          {galleryPhotos.length > 0 ? (
            <PhotoLightbox photos={galleryPhotos} />
          ) : (
            <div className="flex aspect-square max-w-md items-center justify-center rounded-[var(--radius)] border border-dashed border-border bg-secondary/50">
              <Car className="h-16 w-16 text-muted-foreground/40" />
            </div>
          )}
        </section>

        <Card className="lg:sticky lg:top-24">
          <CardHeader className="text-left">
            <Badge variant="secondary" className="w-fit">
              {car.diecastBrand}
            </Badge>
            <CardTitle className="text-2xl">
              {car.make} {car.model}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-left">
            {metaRows.length > 0 && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4">
                {metaRows.map((row) => (
                  <MetaRow key={row.label} label={row.label} value={row.value} />
                ))}
              </dl>
            )}
            {car.notes && (
              <p className="text-sm text-muted-foreground">{car.notes}</p>
            )}
            {car.groups && car.groups.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium">Collection groups</p>
                <div className="flex flex-wrap gap-2">
                  {car.groups.map((g) => (
                    <Link key={g.id} href={`/groups/${g.id}`}>
                      <Badge variant="outline" className="hover:border-primary">
                        {g.name} ({groupTypeLabel(g.groupType)})
                      </Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </article>
  );
}
