import { getTranslations } from "next-intl/server";
import { InstagramIcon, YoutubeIcon } from "@/components/social-icons";
import { CollectionStats } from "@/components/collection-stats";
import { siteConfig } from "@/lib/site-config";

export async function Footer() {
  const t = await getTranslations("footer");

  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="font-heading text-lg font-semibold">{siteConfig.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("tagline")}</p>
            <CollectionStats />
            <p className="mt-3 text-xs text-muted-foreground">
              © {new Date().getFullYear()} {siteConfig.name}
            </p>
          </div>
          <div className="flex gap-4">
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <InstagramIcon />
              Instagram
            </a>
            <a
              href={siteConfig.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <YoutubeIcon />
              YouTube
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
