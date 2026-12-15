"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { AffiliateProductCard } from "@/components/affiliate-product-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CardSkeleton } from "@/components/ui/skeleton";
import type { AffiliateProductPublicJson } from "@/lib/affiliate/products";
import {
  AFFILIATE_PLATFORM_SEED,
  PUBLIC_AFFILIATE_CATEGORIES,
} from "@/lib/affiliate/constants";

type ProductsResponse = {
  items: AffiliateProductPublicJson[];
  total: number;
  page: number;
  totalPages: number;
};

export function AffiliatesPage() {
  const t = useTranslations("affiliates");
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<ProductsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [submitUrl, setSubmitUrl] = useState("");
  const [submitName, setSubmitName] = useState("");
  const [submitEmail, setSubmitEmail] = useState("");
  const [submitNote, setSubmitNote] = useState("");
  const [submitCategory, setSubmitCategory] = useState("diecast");
  const [submitHoneypot, setSubmitHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(queryInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [queryInput]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "24" });
    if (query) params.set("q", query);
    if (platform) params.set("platform", platform);
    if (category) params.set("category", category);
    const res = await fetch(`/api/affiliate-products?${params}`);
    const data = await res.json();
    setResults(data);
    setLoading(false);
  }, [query, platform, category, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const runSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next = queryInput.trim();
    setQuery(next);
    setPage(1);
  };

  const submitLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    setSubmitMessage("");
    const res = await fetch("/api/affiliate-products/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        affiliateUrl: submitUrl,
        category: submitCategory,
        submitterName: submitName || null,
        submitterEmail: submitEmail || null,
        submitterNote: submitNote || null,
        website: submitHoneypot,
      }),
    });
    setSubmitting(false);
    const data = await res.json();
    if (!res.ok) {
      setSubmitError(data.error ?? t("submitError"));
      return;
    }
    setSubmitMessage(data.message ?? t("submitSuccess"));
    setSubmitUrl("");
    setSubmitNote("");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-medium">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("searchTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={runSearch} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label={t("searchLabel")} className="sm:col-span-2">
              <Input
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder={t("searchPlaceholder")}
              />
            </Field>
            <Field label={t("platformFilter")}>
              <Select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
              >
                <option value="">{t("any")}</option>
                {AFFILIATE_PLATFORM_SEED.map((p) => (
                  <option key={p.key} value={p.key}>
                    {t(`platforms.${p.key}`)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("categoryFilter")}>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">{t("any")}</option>
                {PUBLIC_AFFILIATE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t(`categories.${c}`)}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="submit" className="min-h-11">
                <Search className="mr-2 h-4 w-4" />
                {t("search")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : results && results.items.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground">
            {t("results", { count: results.total })}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {results.items.map((product) => (
              <AffiliateProductCard key={product.id} product={product} />
            ))}
          </div>
          {results.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {t("previous")}
              </Button>
              <span className="text-sm text-muted-foreground">
                {t("page", { page: results.page, total: results.totalPages })}
              </span>
              <Button
                variant="secondary"
                disabled={page >= results.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                {t("next")}
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title={t("noResultsTitle")}
          description={t("noResultsDescription")}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("submitTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submitLink} className="grid gap-4">
            <Field label={t("submitUrl")}>
              <Input
                type="url"
                required
                value={submitUrl}
                onChange={(e) => setSubmitUrl(e.target.value)}
                placeholder="https://..."
              />
            </Field>
            <Field label={t("submitCategory")}>
              <Select
                value={submitCategory}
                onChange={(e) => setSubmitCategory(e.target.value)}
              >
                {PUBLIC_AFFILIATE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t(`categories.${c}`)}
                  </option>
                ))}
                <option value="other">{t("categories.other")}</option>
              </Select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("submitName")}>
                <Input
                  value={submitName}
                  onChange={(e) => setSubmitName(e.target.value)}
                />
              </Field>
              <Field label={t("submitEmail")}>
                <Input
                  type="email"
                  value={submitEmail}
                  onChange={(e) => setSubmitEmail(e.target.value)}
                />
              </Field>
            </div>
            <Field label={t("submitNote")}>
              <Textarea
                value={submitNote}
                onChange={(e) => setSubmitNote(e.target.value)}
                rows={3}
              />
            </Field>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={submitHoneypot}
              onChange={(e) => setSubmitHoneypot(e.target.value)}
              className="absolute left-[-9999px] h-0 w-0 opacity-0"
              aria-hidden="true"
            />
            {submitError && (
              <p className="text-sm text-destructive">{submitError}</p>
            )}
            {submitMessage && (
              <p className="text-sm text-primary">{submitMessage}</p>
            )}
            <Button type="submit" disabled={submitting} className="min-h-11">
              {submitting ? t("submitting") : t("submitButton")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">{t("disclosure")}</p>
    </div>
  );
}
