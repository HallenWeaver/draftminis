"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatComposedColorEn } from "@/lib/car-colors";

type CarRow = {
  id: number;
  diecastBrand: string;
  make: string;
  model: string;
  productSeries?: string | null;
  colorKey?: string | null;
  colorKeySecondary?: string | null;
  colorFinish?: string | null;
  colorName?: string | null;
  bodyType?: string | null;
};

type CarsResponse = {
  items: CarRow[];
  total: number;
  page: number;
  totalPages: number;
};

export function AdminCarsList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));

  const [input, setInput] = useState(query);
  const [results, setResults] = useState<CarsResponse | null>(null);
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
      router.replace(`/admin/cars?${params.toString()}`);
    }, 300);
    return () => clearTimeout(timer);
  }, [input, query, router, searchParams]);

  const loadCars = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      sort: "updated",
      page: String(page),
      limit: "48",
    });
    if (query) params.set("q", query);
    const res = await fetch(`/api/cars?${params}`);
    const data = await res.json();
    setResults(data);
    setLoading(false);
  }, [query, page]);

  useEffect(() => {
    loadCars();
  }, [loadCars]);

  const goToPage = (nextPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextPage <= 1) params.delete("page");
    else params.set("page", String(nextPage));
    router.replace(`/admin/cars?${params.toString()}`);
  };

  const clearSearch = () => {
    setInput("");
    pushedQueryRef.current = "";
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    params.delete("page");
    router.replace(`/admin/cars?${params.toString()}`);
  };

  return (
    <div className="space-y-4">
      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search brand, make, model, series…"
          className="min-h-11 pl-9 pr-9"
          aria-label="Search cars"
        />
        {input && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {!loading && results && (
        <p className="text-sm text-muted-foreground">
          {results.total} car{results.total !== 1 ? "s" : ""}
          {query ? ` matching “${query}”` : ""}
        </p>
      )}

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Brand</th>
                <th className="px-4 py-3 text-left font-medium">Make / Model</th>
                <th className="px-4 py-3 text-left font-medium">Series</th>
                <th className="px-4 py-3 text-left font-medium">Color</th>
                <th className="px-4 py-3 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-4 py-3" colSpan={5}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))}

              {!loading && results?.total === 0 && (
                <tr>
                  <td colSpan={5} className="p-4">
                    <EmptyState
                      title="No cars found"
                      description={
                        query
                          ? "Try a different search term."
                          : "Add your first car to get started."
                      }
                    />
                  </td>
                </tr>
              )}

              {!loading &&
                results &&
                results.items.map((car) => (
                  <tr
                    key={car.id}
                    className="border-b border-border transition-colors last:border-0 hover:bg-secondary/50"
                  >
                    <td className="px-4 py-3">{car.diecastBrand}</td>
                    <td className="px-4 py-3">
                      {car.make} {car.model}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {car.productSeries ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatComposedColorEn(
                        car.colorKey,
                        car.colorFinish,
                        car.colorKeySecondary,
                      ) ??
                        car.colorName ??
                        "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/pt/cars/${car.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          View
                        </Link>
                        <Link
                          href={`/admin/cars/${car.id}`}
                          className="text-primary hover:underline"
                        >
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>

      {!loading && results && results.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            Previous
          </Button>
          <span className="px-2 py-1 text-sm text-muted-foreground">
            Page {page} of {results.totalPages}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={page >= results.totalPages}
            onClick={() => goToPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
