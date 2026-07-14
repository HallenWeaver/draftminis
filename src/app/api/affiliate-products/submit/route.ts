import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { AFFILIATE_CATEGORIES } from "@/lib/db/schema";
import { createProductFromUrl } from "@/lib/affiliate/products";
import { isAllowedAffiliateHost } from "@/lib/affiliate/platforms";
import { checkRateLimit, getClientIp } from "@/lib/affiliate/rate-limit";

const submitSchema = z.object({
  affiliateUrl: z.string().url(),
  category: z.enum(AFFILIATE_CATEGORIES).optional(),
  submitterName: z.string().max(120).optional().nullable(),
  submitterEmail: z.string().email().optional().nullable(),
  submitterNote: z.string().max(1000).optional().nullable(),
  website: z.string().optional(),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  // Honeypot: silent success without consuming the rate-limit budget.
  if (parsed.data.website) {
    return jsonOk({ ok: true, message: "received" });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`submit:${ip}`)) {
    return jsonError("Too many submissions. Try again later.", 429);
  }

  if (!isAllowedAffiliateHost(parsed.data.affiliateUrl)) {
    return jsonError("URL must be from a supported affiliate platform", 400);
  }

  try {
    await createProductFromUrl({
      affiliateUrl: parsed.data.affiliateUrl,
      category: parsed.data.category ?? "diecast",
      status: "pending",
      submitterName: parsed.data.submitterName,
      submitterEmail: parsed.data.submitterEmail,
      submitterNote: parsed.data.submitterNote,
    });
    return jsonOk({
      ok: true,
      message: "Link recebido! Aguarde aprovação do administrador.",
    });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Submit failed", 400);
  }
}
