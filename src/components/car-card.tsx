"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Car } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { formatComposedColor } from "@/lib/car-colors";
import { formatCarCardTitle } from "@/lib/car-display";
import type { AppLocale } from "@/i18n/routing";
import { Badge } from "@/components/ui/badge";

export interface CarCardData {
  id: number;
  diecastBrand: string;
  make: string;
  model: string;
  bodyType?: string | null;
  colorKey?: string | null;
  colorKeySecondary?: string | null;
  colorFinish?: string | null;
  colorName?: string | null;
  productSeries?: string | null;
  castingName?: string | null;
  releaseYear?: number | null;
  photos: { thumbnailUrl: string }[];
}

export function CarCard({ car }: { car: CarCardData }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("card");
  const tBody = useTranslations("bodyTypes");
  const title = formatCarCardTitle(car);
  const thumb = car.photos[0]?.thumbnailUrl;
  const composedColor = formatComposedColor(
    locale,
    car.colorKey,
    car.colorFinish,
    car.colorKeySecondary,
  );
  const bodyLabel =
    car.bodyType && tBody.has(car.bodyType)
      ? tBody(car.bodyType)
      : car.bodyType;
  const subtitle = [
    car.releaseYear,
    composedColor,
    bodyLabel,
    car.productSeries,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/cars/${car.id}`}
      className="card-hover group block min-w-[140px] snap-start overflow-hidden rounded-[var(--radius)] border border-border bg-card sm:min-w-0"
    >
      <div className="relative aspect-square bg-secondary">
        {thumb ? (
          <Image
            src={thumb}
            alt={title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 25vw"
            unoptimized
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <Car className="h-8 w-8 opacity-40" />
            <span className="text-xs">{t("noPhoto")}</span>
          </div>
        )}
      </div>
      <div className="space-y-2 p-3">
        <Badge variant="secondary" className="max-w-full truncate">
          {car.diecastBrand}
        </Badge>
        <p className="font-heading font-semibold leading-tight text-card-foreground">
          {title}
        </p>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
    </Link>
  );
}
