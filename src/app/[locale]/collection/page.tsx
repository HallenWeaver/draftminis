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
      <header className="mb-10 max-w-2xl">
        <h1 className="font-heading text-3xl font-medium sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          {t("subtitle")}
        </p>
      </header>
      <HomePage />
    </div>
  );
}
