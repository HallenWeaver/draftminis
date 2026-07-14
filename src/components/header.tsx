import { InstagramIcon, YoutubeIcon } from "@/components/social-icons";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { MainNavLinks } from "@/components/main-nav-links";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site-config";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link
          href="/"
          className="font-heading text-xl font-bold tracking-tight text-foreground"
        >
          {siteConfig.name}
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <MainNavLinks />
          <LocaleSwitcher />
          <a
            href={siteConfig.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-[var(--radius)] px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
            aria-label="DraftMinis on Instagram"
          >
            <InstagramIcon />
            <span className="hidden sm:inline">Instagram</span>
          </a>
          <a
            href={siteConfig.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-[var(--radius)] px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
            aria-label="DraftMinis on YouTube"
          >
            <YoutubeIcon />
            <span className="hidden sm:inline">YouTube</span>
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
