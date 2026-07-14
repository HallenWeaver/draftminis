"use client";

import { Flag, Package, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { AffiliateProductPublicJson } from "@/lib/affiliate/products";
import {
  discountPercent,
  formatMoneyCents,
} from "@/lib/affiliate/pricing";
import {
  AFFILIATE_REPORT_REASONS,
  type AffiliateReportReason,
} from "@/lib/db/schema";

export function AffiliateProductCard({
  product,
}: {
  product: AffiliateProductPublicJson;
}) {
  const t = useTranslations("affiliates");
  const sale = formatMoneyCents(product.priceCents, product.currency);
  const original = formatMoneyCents(
    product.originalPriceCents,
    product.currency,
  );
  const pct = discountPercent(product.priceCents, product.originalPriceCents);

  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<AffiliateReportReason>("broken_link");
  const [note, setNote] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSubmitting(true);
    setError("");
    setMessage("");

    const res = await fetch(`/api/affiliate-products/${product.id}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reason,
        note: note.trim() || null,
        website: honeypot,
      }),
    });
    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? t("reportError"));
      return;
    }

    setMessage(t("reportSuccess"));
    setNote("");
    setReason("broken_link");
    window.setTimeout(() => setOpen(false), 1500);
  };

  return (
    <article
      className={`card-hover relative rounded-[var(--radius)] border border-border bg-card ${
        open ? "z-20 overflow-visible" : "overflow-hidden"
      }`}
    >      <a
        href={`/api/affiliate/out/${product.id}`}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="group block"
      >
        <div className="relative aspect-square bg-secondary">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <Package className="h-8 w-8 opacity-40" />
              <span className="text-xs">{t("noImage")}</span>
            </div>
          )}
          {pct != null && (
            <span className="absolute right-2 top-2 rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
              -{pct}%
            </span>
          )}
        </div>
        <div className="space-y-2 p-3 pb-10">
          <div className="flex flex-wrap gap-1">
            {product.platformName && (
              <Badge variant="secondary" className="max-w-full truncate">
                {product.platformName}
              </Badge>
            )}
            {product.category && (
              <Badge variant="outline" className="max-w-full truncate">
                {t(`categories.${product.category}`)}
              </Badge>
            )}
          </div>
          <p className="font-heading font-semibold leading-tight text-card-foreground line-clamp-2">
            {product.title}
          </p>
          {sale && (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              {original && pct != null && (
                <span className="text-xs text-muted-foreground line-through">
                  {original}
                </span>
              )}
              <span className="text-sm font-semibold text-card-foreground">
                {sale}
              </span>
            </div>
          )}
        </div>
      </a>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
          setError("");
          setMessage("");
        }}
        className="absolute bottom-2 left-3 inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <Flag className="h-3 w-3" />
        {t("report")}
      </button>

      {open && (
        <div
          className="absolute inset-x-0 bottom-0 z-10 border-t border-border bg-card p-3 shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-medium">{t("reportTitle")}</p>
            <button
              type="button"
              aria-label={t("reportClose")}
              onClick={() => setOpen(false)}
              className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={submitReport} className="space-y-3">
            <Field label={t("reportReason")}>
              <Select
                value={reason}
                onChange={(e) =>
                  setReason(e.target.value as AffiliateReportReason)
                }
              >
                {AFFILIATE_REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {t(`reportReasons.${r}`)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("reportNote")}>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                maxLength={500}
                placeholder={t("reportNotePlaceholder")}
              />
            </Field>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="absolute left-[-9999px] h-0 w-0 opacity-0"
              aria-hidden="true"
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
            {message && (
              <p className="text-xs text-card-foreground">{message}</p>
            )}
            <Button
              type="submit"
              size="sm"
              disabled={submitting || Boolean(message)}
              className="w-full"
            >
              {submitting ? t("reportSubmitting") : t("reportSubmit")}
            </Button>
          </form>
        </div>
      )}
    </article>
  );
}
