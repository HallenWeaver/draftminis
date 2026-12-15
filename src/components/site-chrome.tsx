"use client";

import type { ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";

export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const landing = pathname === "/";

  if (landing) return children;

  return (
    <>
      {header}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      {footer}
    </>
  );
}
