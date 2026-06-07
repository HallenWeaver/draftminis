import { auth } from "@/lib/auth";
import Link from "next/link";
import { signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Admin" };

const navLinks = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/cars", label: "Cars" },
  { href: "/admin/cars/new", label: "Add car" },
  { href: "/admin/groups", label: "Groups" },
  { href: "/admin/groups/new", label: "Add group" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  return (
    <div className="space-y-6">
      {session?.user && (
        <nav className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius)] border border-border bg-card px-4 py-3">
          <div className="flex flex-wrap gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-[calc(var(--radius)-2px)] px-3 py-1.5 text-sm transition-colors hover:bg-secondary hover:text-primary",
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
          >
            <Button type="submit" variant="ghost" size="sm">
              Sign out ({session.user.email})
            </Button>
          </form>
        </nav>
      )}
      {children}
    </div>
  );
}
