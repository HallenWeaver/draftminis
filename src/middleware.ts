import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const path = req.nextUrl.pathname;
  const isAdminRoute =
    path.startsWith("/admin") && path !== "/admin/login";
  const isMutatingApi =
    req.nextUrl.pathname.startsWith("/api/") &&
    ["POST", "PATCH", "PUT", "DELETE"].includes(req.method) &&
    !req.nextUrl.pathname.startsWith("/api/auth");

  if ((isAdminRoute || isMutatingApi) && !req.auth) {
    if (isAdminRoute) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/api/cars",
    "/api/cars/:path*",
    "/api/groups",
    "/api/groups/:path*",
    "/api/admin/:path*",
  ],
};
