"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { InstagramIcon, YoutubeIcon } from "@/components/social-icons";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site-config";

export function SiteMenu() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const locale = useLocale();
  const t = useTranslations("nav");

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius)] text-foreground transition-colors hover:bg-secondary"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(true)}
      >
        <Menu size={22} />
        <span className="sr-only">{t("openMenu")}</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            aria-label={t("closeMenu")}
            onClick={() => setOpen(false)}
          />
          <nav
            id="site-menu"
            className="menu-panel absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r-2 border-primary bg-background px-6 py-6"
          >
            <div className="flex items-center justify-between">
              <p className="font-brand text-lg text-foreground">Draft Minis</p>
              <button
                ref={closeRef}
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius)] text-foreground transition-colors hover:bg-secondary"
                onClick={() => setOpen(false)}
              >
                <X size={22} />
                <span className="sr-only">{t("closeMenu")}</span>
              </button>
            </div>
            <div className="mt-10 flex flex-col gap-1">
              <Link
                href="/collection"
                onClick={() => setOpen(false)}
                className="font-brand py-3 text-2xl text-foreground transition-colors hover:text-primary-ink"
              >
                {t("collection")}
              </Link>
              {locale === "pt" && (
                <Link
                  href="/afiliados"
                  onClick={() => setOpen(false)}
                  className="font-brand py-3 text-2xl text-foreground transition-colors hover:text-primary-ink"
                >
                  {t("affiliates")}
                </Link>
              )}
            </div>
            <div className="mt-auto flex flex-col gap-4 border-t border-border pt-6">
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary-ink"
              >
                <InstagramIcon />
                Instagram
              </a>
              <a
                href={siteConfig.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary-ink"
              >
                <YoutubeIcon />
                YouTube
              </a>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
