import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/lib/site-config";

export async function HeroSection() {
  const t = await getTranslations("site");

  return (
    <header className="mb-10 max-w-2xl">
      <h1 className="font-heading text-4xl font-medium sm:text-5xl">
        {siteConfig.name}
      </h1>
      <p className="mt-3 text-base text-muted-foreground sm:text-lg">
        {t("tagline")}
      </p>
    </header>
  );
}
