import { NextResponse } from "next/server";
import { logAffiliateClick } from "@/lib/affiliate/clicks";
import {
  getProductWithPlatform,
  isPublicProduct,
} from "@/lib/affiliate/products";
import { isAllowedAffiliateHost } from "@/lib/affiliate/platforms";
import { checkRateLimit, getClientIp } from "@/lib/affiliate/rate-limit";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: RouteContext) {
  const { id } = await params;
  const productId = parseInt(id, 10);
  if (Number.isNaN(productId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const product = await getProductWithPlatform(productId);
  if (!product || !isPublicProduct(product)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!isAllowedAffiliateHost(product.affiliateUrl)) {
    return NextResponse.json({ error: "Invalid product link" }, { status: 400 });
  }

  const ip = getClientIp(req);
  if (
    checkRateLimit(`out:${ip}`, 120) &&
    checkRateLimit(`out:${ip}:${productId}`, 30)
  ) {
    await logAffiliateClick({
      productId,
      referrer: req.headers.get("referer"),
      userAgent: req.headers.get("user-agent"),
      locale: "pt",
    });
  }

  return NextResponse.redirect(product.affiliateUrl, 302);
}
