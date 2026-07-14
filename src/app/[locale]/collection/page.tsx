import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { HomePage } from "@/components/home-page";
import { routing } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function CollectionPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("collection");

  return (
    <div>
      <section className="hero-gradient -mx-4 mb-10 rounded-[var(--radius)] px-4 py-8 text-center sm:py-10">
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
          {t("subtitle")}
        </p>
      </section>
      <HomePage />
    </div>
  );
}
