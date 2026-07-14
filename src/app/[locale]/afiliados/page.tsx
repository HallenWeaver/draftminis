import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AffiliatesPage } from "@/components/affiliates-page";

export function generateStaticParams() {
  return [{ locale: "pt" }];
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== "pt") notFound();
  setRequestLocale(locale);

  return <AffiliatesPage />;
}
