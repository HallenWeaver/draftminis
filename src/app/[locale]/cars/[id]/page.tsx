import { ChevronLeft, Car } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getCarWithPhotos } from "@/lib/cars";
import { formatComposedColor } from "@/lib/car-colors";
import type { AppLocale } from "@/i18n/routing";
import { buildShareMetadata } from "@/lib/metadata";
import { PhotoLightbox } from "@/components/photo-lightbox";
import { MetaRow } from "@/components/meta-row";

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
    <article className="flex flex-col gap-8 lg:h-[calc(100dvh-323px)] lg:min-h-0 lg:gap-6 lg:overflow-hidden">
      <Link
        href="/collection"
        className="inline-flex shrink-0 items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary-ink"
      >
        <ChevronLeft className="h-4 w-4" />
        {t("back")}
      </Link>

      <div className="grid min-h-0 flex-1 gap-8 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-stretch">
        <section className="order-1 min-h-0 lg:order-2">
          {galleryPhotos.length > 0 ? (
            <PhotoLightbox photos={galleryPhotos} layout="hero" />
          ) : (
            <div className="flex aspect-square max-w-md items-center justify-center rounded-[var(--radius)] border border-dashed border-border bg-secondary/50">
              <Car className="h-16 w-16 text-muted-foreground/40" />
            </div>
          )}
        </section>

        <div className="order-2 min-h-0 overflow-y-auto lg:order-1">
          <p className="text-sm text-muted-foreground">{car.diecastBrand}</p>
          <h1 className="mt-1 font-heading text-3xl font-medium">
            {car.make} {car.model}
          </h1>
          {metaRows.length > 0 && (
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4">
              {metaRows.map((row) => (
                <MetaRow key={row.label} label={row.label} value={row.value} />
              ))}
            </dl>
          )}
          {car.notes && (
            <p className="mt-6 text-sm text-muted-foreground">{car.notes}</p>
          )}
          {car.groups && car.groups.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-medium">{t("collectionGroups")}</p>
              <div className="flex flex-col gap-2">
                {car.groups.map((g) => (
                  <Link
                    key={g.id}
                    href={`/groups/${g.id}`}
                    className="text-sm text-foreground transition-colors hover:text-primary-ink"
                  >
                    {g.name}
                    <span className="text-muted-foreground">
                      {" "}
                      · {tGroup.has(g.groupType) ? tGroup(g.groupType) : g.groupType}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
