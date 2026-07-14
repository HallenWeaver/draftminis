import { ChevronLeft, Package } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getGroupWithDetails } from "@/lib/groups";
import { buildShareMetadata } from "@/lib/metadata";
import { CarCard } from "@/components/car-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PhotoLightbox } from "@/components/photo-lightbox";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const group = await getGroupWithDetails(parseInt(id, 10));
  const t = await getTranslations({ locale, namespace: "detail" });
  const tGroup = await getTranslations({ locale, namespace: "groupTypes" });
  if (!group) return { title: t("notFoundGroup") };

  const typeLabel = tGroup.has(group.groupType)
    ? tGroup(group.groupType)
    : group.groupType;
  const title = group.name;
  const description = [typeLabel, group.diecastBrand, group.name]
    .filter(Boolean)
    .join(" · ");

  return buildShareMetadata({
    title,
    description,
    path: `/${locale}/groups/${id}`,
    imagePath: group.photos[0]?.url ?? null,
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

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("detail");
  const tGroup = await getTranslations("groupTypes");

  const group = await getGroupWithDetails(parseInt(id, 10));
  if (!group) notFound();

  const galleryPhotos = group.photos.map((p) => ({
    id: p.id,
    url: p.url,
    alt: group.name,
  }));

  const metaRows = [
    group.releaseYear && {
      label: t("releaseYearGroup"),
      value: group.releaseYear,
    },
    {
      label: t("carsInGroup"),
      value: t("carsInGroupCount", { count: group.cars.length }),
    },
  ].filter(Boolean) as { label: string; value: React.ReactNode }[];

  return (
    <article className="space-y-8">
      <Link
        href="/collection"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" />
        {t("back")}
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
        <section className="space-y-8">
          {galleryPhotos.length > 0 ? (
            <PhotoLightbox photos={galleryPhotos} aspectClass="aspect-video" />
          ) : (
            <div className="flex aspect-video max-w-md items-center justify-center rounded-[var(--radius)] border border-dashed border-border bg-secondary/50">
              <Package className="h-16 w-16 text-muted-foreground/40" />
            </div>
          )}

          <section>
            <h2 className="font-heading mb-4 text-xl font-semibold">
              {t("carsInGroup")}
            </h2>
            {group.cars.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {group.cars.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("noCarsInGroup")}</p>
            )}
          </section>
        </section>

        <Card className="lg:sticky lg:top-24">
          <CardHeader className="text-left">
            <Badge className="w-fit">
              {tGroup.has(group.groupType)
                ? tGroup(group.groupType)
                : group.groupType}
            </Badge>
            <p className="text-sm text-muted-foreground">{group.diecastBrand}</p>
            <CardTitle className="text-2xl">{group.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-left">
            {metaRows.length > 0 && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4">
                {metaRows.map((row) => (
                  <MetaRow key={row.label} label={row.label} value={row.value} />
                ))}
              </dl>
            )}
            {group.notes && (
              <p className="text-sm text-muted-foreground">{group.notes}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </article>
  );
}
