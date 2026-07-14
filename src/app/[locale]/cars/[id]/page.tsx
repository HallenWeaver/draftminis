import { ChevronLeft, Car } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getCarWithPhotos } from "@/lib/cars";
import { formatComposedColor } from "@/lib/car-colors";
import type { AppLocale } from "@/i18n/routing";
import { buildShareMetadata } from "@/lib/metadata";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PhotoLightbox } from "@/components/photo-lightbox";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const car = await getCarWithPhotos(parseInt(id, 10));
  const t = await getTranslations({ locale, namespace: "detail" });
  if (!car) return { title: t("notFoundCar") };

  const title = `${car.make} ${car.model}`;
  const composed = formatComposedColor(
    locale as AppLocale,
    car.colorKey,
    car.colorFinish,
    car.colorKeySecondary,
  );
  const description = [
    car.diecastBrand,
    `${car.make} ${car.model}`,
    car.productSeries,
    composed,
  ]
    .filter(Boolean)
    .join(" · ");

  return buildShareMetadata({
    title,
    description,
    path: `/${locale}/cars/${id}`,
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
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("detail");
  const tBody = await getTranslations("bodyTypes");
  const tGroup = await getTranslations("groupTypes");

  const car = await getCarWithPhotos(parseInt(id, 10));
  if (!car) notFound();

  const composedColor = formatComposedColor(
    locale as AppLocale,
    car.colorKey,
    car.colorFinish,
    car.colorKeySecondary,
  );

  const metaRows = [
    car.productSeries && {
      label: t("productSeries"),
      value: car.productSeries,
    },
    composedColor && { label: t("color"), value: composedColor },
    car.colorName && { label: t("paintName"), value: car.colorName },
    car.bodyType && {
      label: t("bodyType"),
      value: tBody.has(car.bodyType) ? tBody(car.bodyType) : car.bodyType,
    },
    car.releaseYear && { label: t("releaseYear"), value: car.releaseYear },
    car.acquiredYear && {
      label: t("acquiredYear"),
      value: car.acquiredYear,
    },
    car.scale && { label: t("scale"), value: car.scale },
    car.castingName && { label: t("casting"), value: car.castingName },
  ].filter(Boolean) as { label: string; value: React.ReactNode }[];

  const galleryPhotos = car.photos.map((p) => ({
    id: p.id,
    url: p.url,
    alt: `${car.make} ${car.model}`,
  }));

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
                <p className="mb-2 text-sm font-medium">{t("collectionGroups")}</p>
                <div className="flex flex-wrap gap-2">
                  {car.groups.map((g) => (
                    <Link key={g.id} href={`/groups/${g.id}`}>
                      <Badge variant="outline" className="hover:border-primary">
                        {g.name} (
                        {tGroup.has(g.groupType)
                          ? tGroup(g.groupType)
                          : g.groupType}
                        )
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
