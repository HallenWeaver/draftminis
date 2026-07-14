"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { AffiliatesNavLink } from "@/components/affiliates-nav-link";

export function MainNavLinks() {
  const t = useTranslations("nav");

  return (
    <>
      <Link
        href="/collection"
        className="rounded-[var(--radius)] px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
      >
        {t("collection")}
      </Link>
      <AffiliatesNavLink />
    </>
  );
}
