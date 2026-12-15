import { ChevronLeft, Package } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getProductWithPlatform,
  isPublicProduct,
  productToPublicJson,
} from "@/lib/affiliate/products";
import {
  discountPercent,
  formatMoneyCents,
} from "@/lib/affiliate/pricing";
import { auth, requireAdmin } from "@/lib/auth";
import { buildShareMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (locale !== "pt") return { title: "Not found" };
  const product = await getProductWithPlatform(parseInt(id, 10));
  const t = await getTranslations({ locale, namespace: "affiliates" });
  if (!product) return { title: t("notFound") };
  if (!isPublicProduct(product)) {
    const session = await auth();
    if (!session?.user) return { title: t("notFound") };
  }
  return buildShareMetadata({
    title: product.title,
    description: product.description ?? product.platformName ?? "",
    path: `/${locale}/afiliados/${id}`,
    imagePath: product.imageUrl,
  });
}

export default async function AffiliateDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (locale !== "pt") notFound();
  setRequestLocale(locale);

  const t = await getTranslations("affiliates");
  const full = await getProductWithPlatform(parseInt(id, 10));
  if (!full) notFound();

  let isAdminPreview = false;
  if (!isPublicProduct(full)) {
    const session = await requireAdmin();
    if (!session) notFound();
    isAdminPreview = true;
  }

  const product = isAdminPreview ? full : productToPublicJson(full);
  const sale = formatMoneyCents(product.priceCents, product.currency);
  const original = formatMoneyCents(
    product.originalPriceCents,
    product.currency,
  );
  const pct = discountPercent(product.priceCents, product.originalPriceCents);
  const canBuy = isPublicProduct(full);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Link
        href="/afiliados"
        className="inline-flex items-center text-sm text-muted-foreground transition-colors hover:text-primary-ink"
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        {t("back")}
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-[var(--radius)] border border-border bg-secondary">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Package className="h-16 w-16 opacity-40" />
            </div>
          )}
          {pct != null && (
            <span className="absolute right-3 top-3 bg-background px-1.5 py-0.5 text-sm tabular-nums text-foreground">
              −{pct}%
            </span>
          )}
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-2">
              {product.platformName && (
                <Badge variant="secondary">{product.platformName}</Badge>
              )}
              <Badge variant="outline">
                {t(`categories.${product.category}`)}
              </Badge>
            </div>
            <CardTitle className="font-heading text-2xl">{product.title}</CardTitle>
            {sale && (
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                {original && pct != null && (
                  <span className="text-base text-muted-foreground line-through">
                    {original}
                  </span>
                )}
                <p className="text-xl font-semibold text-card-foreground">
                  {sale}
                </p>
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {product.description && (
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {product.description}
              </p>
            )}
            {canBuy ? (
              <a
                href={`/api/affiliate/out/${product.id}`}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className={`${buttonVariants({ variant: "primary", size: "lg" })} w-full`}
              >
                {t("buyCta")}
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("adminPreviewStatus", { status: full.status })}
              </p>
            )}
            <p className="text-xs text-muted-foreground">{t("disclosure")}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
