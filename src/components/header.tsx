import { LocaleSwitcher } from "@/components/locale-switcher";
import { SiteMenu } from "@/components/site-menu";
import { Link } from "@/i18n/navigation";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b-2 border-primary bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <SiteMenu />
          <Link href="/" className="font-brand text-lg leading-none text-foreground">
            Draft Minis
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
