import { auth } from "@/lib/auth";
import Link from "next/link";
import { signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Admin" };

const navLinks = [
  { href: "/admin", label: "Dashboard", mobileNav: true },
  { href: "/admin/cars", label: "Cars", mobileNav: true },
  { href: "/admin/cars/new", label: "Add car", mobileNav: false },
  { href: "/admin/groups", label: "Groups", mobileNav: true },
  { href: "/admin/groups/new", label: "Add group", mobileNav: false },
  { href: "/admin/affiliates", label: "Affiliates", mobileNav: true },
  { href: "/admin/affiliates?status=pending", label: "Pending", mobileNav: false },
  { href: "/admin/affiliates/issues", label: "Aff. issues", mobileNav: false },
  { href: "/admin/affiliates?status=rejected", label: "Rejected", mobileNav: false },
  { href: "/admin/affiliates?status=archived", label: "Archived", mobileNav: false },
  { href: "/admin/affiliates/dashboard", label: "Aff. dash", mobileNav: false },
  { href: "/admin/affiliates/reports", label: "Aff. reports", mobileNav: false },
  { href: "/admin/affiliates/settings", label: "Aff. settings", mobileNav: false },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8">
      {session?.user && (
        <nav className="rounded-[var(--radius)] border border-border bg-card px-4 py-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="-mx-1 flex gap-1 overflow-x-auto pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:pb-0">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex min-h-11 shrink-0 items-center rounded-[calc(var(--radius)-2px)] px-4 py-2.5 text-sm transition-colors hover:bg-secondary hover:text-primary-ink",
                    !link.mobileNav && "hidden md:inline-flex",
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
              className="shrink-0"
            >
              <Button type="submit" variant="ghost" size="sm" className="min-h-11">
                Sign out ({session.user.email})
              </Button>
            </form>
          </div>
        </nav>
      )}
      {children}
    </main>
  );
}
