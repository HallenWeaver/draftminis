"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AFFILIATE_CATEGORY_LABELS } from "@/lib/affiliate/constants";
import type { AffiliateProductJson } from "@/lib/affiliate/products";
import {
  discountPercent,
  formatMoneyCents,
} from "@/lib/affiliate/pricing";

type ProductsResponse = {
  items: AffiliateProductJson[];
  total: number;
  page: number;
  totalPages: number;
};

function formatListPrice(product: AffiliateProductJson) {
  const sale = formatMoneyCents(product.priceCents, product.currency);
  if (!sale) return "—";
  const pct = discountPercent(product.priceCents, product.originalPriceCents);
  if (pct != null) return `${sale} (−${pct}%)`;
  return sale;
}

export function AdminAffiliatesList({
  defaultStatus = "approved",
  title,
}: {
  defaultStatus?: string;
  title: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));

  const [input, setInput] = useState(query);
  const [results, setResults] = useState<ProductsResponse | null>(null);
  const [clickCounts, setClickCounts] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const pushedQueryRef = useRef(query);

  useEffect(() => {
    if (query === pushedQueryRef.current) return;
    pushedQueryRef.current = query;
    setInput(query);
  }, [query]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = input.trim();
      if (trimmed === query) return;
      pushedQueryRef.current = trimmed;
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set("q", trimmed);
      else params.delete("q");
      params.delete("page");
      router.replace(`?${params.toString()}`);
    }, 300);
    return () => clearTimeout(timer);
  }, [input, query, router, searchParams]);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      status: defaultStatus,
      page: String(page),
      limit: "48",
    });
    if (query) params.set("q", query);
    const [listRes, clicksRes] = await Promise.all([
      fetch(`/api/affiliate-products?${params}`),
      fetch("/api/admin/affiliates/click-counts"),
    ]);
    const data = await listRes.json();
    setResults(data);
    if (clicksRes.ok) {
      const clicks = await clicksRes.json();
      setClickCounts(clicks.productClickCounts ?? {});
    }
    setLoading(false);
  }, [query, page, defaultStatus]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-2xl font-bold">{title}</h1>
        <Link
          href="/admin/affiliates/new"
          className={buttonVariants({ variant: "primary" })}
        >
          Add product
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search products…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : results && results.items.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground">{results.total} product(s)</p>
          <div className="space-y-2">
            {results.items.map((product) => (
              <Card key={product.id} className="p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{product.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {product.platformName} ·{" "}
                      {AFFILIATE_CATEGORY_LABELS[product.category]} ·{" "}
                      {formatListPrice(product)} ·{" "}
                      {product.status}
                      {clickCounts[product.id] != null && (
                        <> · {clickCounts[product.id]} click(s)</>
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/admin/affiliates/${product.id}`}
                      className={buttonVariants({ variant: "secondary", size: "sm" })}
                    >
                      Edit
                    </Link>
                    {product.status === "approved" && (
                      <Link
                        href={`/pt/afiliados/${product.id}`}
                        target="_blank"
                        className={buttonVariants({ variant: "ghost", size: "sm" })}
                      >
                        View
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
          {results.totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  params.set("page", String(page - 1));
                  router.push(`?${params.toString()}`);
                }}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={page >= results.totalPages}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  params.set("page", String(page + 1));
                  router.push(`?${params.toString()}`);
                }}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState title="No products" description="No affiliate products match." />
      )}
    </div>
  );
}
