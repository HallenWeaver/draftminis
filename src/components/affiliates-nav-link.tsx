"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function AffiliatesNavLink() {
  const locale = useLocale();
  const t = useTranslations("nav");
  if (locale !== "pt") return null;

  return (
    <Link
      href="/afiliados"
      className="rounded-[var(--radius)] px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
    >
      {t("affiliates")}
    </Link>
  );
}
