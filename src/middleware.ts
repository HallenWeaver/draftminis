import { auth } from "@/lib/auth";
import { routing } from "@/i18n/routing";
import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";

const intlMiddleware = createIntlMiddleware(routing);

function localeFromPath(path: string): string {
  if (path.startsWith("/en")) return "en";
  if (path.startsWith("/pt")) return "pt";
  if (path.startsWith("/admin")) return "en";
  return routing.defaultLocale;
}

function withLocaleHeader(req: NextRequest, locale: string): NextRequest {
  const headers = new Headers(req.headers);
  headers.set("x-url-locale", locale);
  return new NextRequest(req.url, { headers });
}

export default auth((req) => {
  const path = req.nextUrl.pathname;

  if (path === "/") {
    return NextResponse.redirect(new URL("/pt", req.url));
  }
  if (path.startsWith("/cars/") || path.startsWith("/groups/")) {
    return NextResponse.redirect(new URL(`/pt${path}`, req.url));
  }
  if (path === "/en/afiliados" || path.startsWith("/en/afiliados/")) {
    return NextResponse.redirect(
      new URL(path.replace(/^\/en/, "/pt"), req.url),
    );
  }
  if (/^\/(pt|en)\/admin/.test(path)) {
    return NextResponse.redirect(
      new URL(path.replace(/^\/(pt|en)/, ""), req.url),
    );
  }

  const isAdminRoute =
    path.startsWith("/admin") && path !== "/admin/login";
  const isPublicAffiliateSubmit =
    path === "/api/affiliate-products/submit" && req.method === "POST";
  const isPublicAffiliateReport =
    /^\/api\/affiliate-products\/\d+\/report$/.test(path) &&
    req.method === "POST";
  const isMutatingApi =
    path.startsWith("/api/") &&
    ["POST", "PATCH", "PUT", "DELETE"].includes(req.method) &&
    !path.startsWith("/api/auth") &&
    !isPublicAffiliateSubmit &&
    !isPublicAffiliateReport;

  if (path.startsWith("/admin") || path.startsWith("/api/")) {
    if ((isAdminRoute || isMutatingApi) && !req.auth) {
      if (isAdminRoute) {
        return NextResponse.redirect(new URL("/admin/login", req.url));
      }
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.next({
      request: { headers: withLocaleHeader(req, localeFromPath(path)).headers },
    });
  }

  const locale = localeFromPath(path);
  return intlMiddleware(withLocaleHeader(req, locale));
});

export const config = {
  matcher: [
    "/",
    "/(pt|en)/:path*",
    "/cars/:path*",
    "/groups/:path*",
    "/admin",
    "/admin/:path*",
    "/api/cars",
    "/api/cars/:path*",
    "/api/groups",
    "/api/groups/:path*",
    "/api/admin/:path*",
    "/api/affiliate-products",
    "/api/affiliate-products/:path*",
    "/api/affiliate-reports/:path*",
    "/api/affiliate/out/:path*",
  ],
};
