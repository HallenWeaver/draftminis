import { setRequestLocale } from "next-intl/server";
import { HomePage } from "@/components/home-page";
import { HeroSection } from "@/components/hero-section";
import { routing } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div>
      <HeroSection />
      <HomePage />
    </div>
  );
}
