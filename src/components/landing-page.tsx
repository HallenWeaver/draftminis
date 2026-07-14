import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export async function LandingPage() {
  const t = await getTranslations("landing");
  const locale = await getLocale();

  return (
    <section className="hero-gradient -mx-4 flex min-h-[70vh] flex-col items-center justify-center rounded-[var(--radius)] px-4 py-16 text-center sm:py-24">
      <h1 className="font-heading text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
        {siteConfig.name}
      </h1>
      <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground sm:text-lg">
        {t("tagline")}
      </p>
      <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
        <Link
          href="/collection"
          className={cn(buttonVariants({ variant: "primary", size: "lg" }), "min-h-12")}
        >
          {t("ctaCollection")}
        </Link>
        {locale === "pt" && (
          <Link
            href="/afiliados"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "min-h-12",
            )}
          >
            {t("ctaAffiliates")}
          </Link>
        )}
      </div>
      <p className="mx-auto mt-8 max-w-md text-sm text-muted-foreground">
        {t("supporting")}
      </p>
    </section>
  );
}
