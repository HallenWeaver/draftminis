"use client";

import { useCallback, useEffect, useState } from "react";
import { Shuffle, X } from "lucide-react";
import { CarCard, type CarCardData } from "./car-card";
import { GroupCard, type GroupCardData } from "./group-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CardSkeleton } from "@/components/ui/skeleton";
import { BrowsePrompt, EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

type BrowseMode = "cars" | "groups";

const FILTER_LABELS: Record<string, string> = {
  diecast_brand: "Diecast brand",
  make: "Make",
  model: "Model",
  product_series: "Product series",
  color: "Color",
  body_type: "Body type",
  release_year: "Release year",
  acquired_year: "In collection since",
  group_type: "Group type",
  name: "Name",
};

export function HomePage() {
  const [featured, setFeatured] = useState<CarCardData[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [mode, setMode] = useState<BrowseMode>("cars");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [results, setResults] = useState<{
    items: CarCardData[] | GroupCardData[];
    total: number;
    page: number;
    totalPages: number;
  } | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [facets, setFacets] = useState<{
    diecastBrands?: string[];
    makes?: string[];
    productSeries?: string[];
    colors?: string[];
    bodyTypes?: string[];
    groupTypes?: string[];
  }>({});

  const loadFeatured = useCallback(async (refresh = false) => {
    setFeaturedLoading(true);
    const res = await fetch(`/api/featured${refresh ? "?refresh=1" : ""}`);
    const data = await res.json();
    setFeatured(data.items ?? []);
    setFeaturedLoading(false);
  }, []);

  useEffect(() => {
    loadFeatured();
  }, [loadFeatured]);

  useEffect(() => {
    const refreshFeatured = () => {
      if (document.visibilityState === "visible") {
        loadFeatured();
      }
    };
    document.addEventListener("visibilitychange", refreshFeatured);
    return () => document.removeEventListener("visibilitychange", refreshFeatured);
  }, [loadFeatured]);

  useEffect(() => {
    fetch(`/api/facets?type=${mode === "cars" ? "cars" : "groups"}`)
      .then((r) => r.json())
      .then(setFacets);
  }, [mode]);

  const runSearch = useCallback(
    async (p = 1, filterOverride?: Record<string, string>) => {
      setLoading(true);
      const activeFilters = filterOverride ?? filters;
      const params = new URLSearchParams({
        ...activeFilters,
        page: String(p),
        limit: "24",
      });
      const endpoint = mode === "cars" ? "/api/cars" : "/api/groups";
      const res = await fetch(`${endpoint}?${params}`);
      const data = await res.json();
      setResults(data);
      setPage(p);
      setLoading(false);
    },
    [filters, mode],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    runSearch(1);
  };

  const updateFilter = (key: string, value: string) => {
    setFilters((f) => {
      const next = { ...f };
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });
  };

  const removeFilter = (key: string) => {
    const next = { ...filters };
    delete next[key];
    setFilters(next);
    if (submitted) {
      runSearch(1, next);
    }
  };

  const clearAllFilters = () => {
    setFilters({});
    if (submitted) {
      runSearch(1, {});
    }
  };

  const clearResults = () => {
    setFilters({});
    setSubmitted(false);
    setResults(null);
  };

  const switchMode = (next: BrowseMode) => {
    setMode(next);
    setSubmitted(false);
    setResults(null);
    setFilters({});
  };

  const activeFilterEntries = Object.entries(filters);

  return (
    <div className="space-y-12">
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-xl font-semibold">Featured</h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => loadFeatured(true)}
          >
            <Shuffle className="h-4 w-4" />
            Shuffle
          </Button>
        </div>
        {featuredLoading ? (
          <div className="flex gap-3 overflow-hidden sm:grid sm:grid-cols-3 md:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible md:grid-cols-5">
            {featured.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="space-y-6">
        <div className="inline-flex rounded-[var(--radius)] border border-border bg-secondary p-1">
          <button
            type="button"
            onClick={() => switchMode("cars")}
            className={cn(
              "rounded-[calc(var(--radius)-2px)] px-4 py-2 text-sm font-medium transition-colors",
              mode === "cars"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Cars
          </button>
          <button
            type="button"
            onClick={() => switchMode("groups")}
            className={cn(
              "rounded-[calc(var(--radius)-2px)] px-4 py-2 text-sm font-medium transition-colors",
              mode === "groups"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Packs & Sets
          </button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Search the collection</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={onSubmit}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <Field label="Diecast brand">
                <Select
                  value={filters.diecast_brand ?? ""}
                  onChange={(e) => updateFilter("diecast_brand", e.target.value)}
                >
                  <option value="">Any</option>
                  {facets.diecastBrands?.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </Select>
              </Field>

              {mode === "cars" ? (
                <>
                  <Field label="Make">
                    <Select
                      value={filters.make ?? ""}
                      onChange={(e) => updateFilter("make", e.target.value)}
                    >
                      <option value="">Any</option>
                      {facets.makes?.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Model">
                    <Input
                      value={filters.model ?? ""}
                      onChange={(e) => updateFilter("model", e.target.value)}
                      placeholder="Contains…"
                    />
                  </Field>
                  <Field label="Product series">
                    <Select
                      value={filters.product_series ?? ""}
                      onChange={(e) =>
                        updateFilter("product_series", e.target.value)
                      }
                    >
                      <option value="">Any</option>
                      {facets.productSeries?.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Color">
                    <Select
                      value={filters.color ?? ""}
                      onChange={(e) => updateFilter("color", e.target.value)}
                    >
                      <option value="">Any</option>
                      {facets.colors?.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Body type">
                    <Select
                      value={filters.body_type ?? ""}
                      onChange={(e) => updateFilter("body_type", e.target.value)}
                    >
                      <option value="">Any</option>
                      {facets.bodyTypes?.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Release year">
                    <Input
                      type="number"
                      value={filters.release_year ?? ""}
                      onChange={(e) =>
                        updateFilter("release_year", e.target.value)
                      }
                    />
                  </Field>
                  <Field label="In collection since">
                    <Input
                      type="number"
                      value={filters.acquired_year ?? ""}
                      onChange={(e) =>
                        updateFilter("acquired_year", e.target.value)
                      }
                    />
                  </Field>
                </>
              ) : (
                <>
                  <Field label="Group type">
                    <Select
                      value={filters.group_type ?? ""}
                      onChange={(e) => updateFilter("group_type", e.target.value)}
                    >
                      <option value="">Any</option>
                      <option value="pack">Pack</option>
                      <option value="bundle">Bundle</option>
                      <option value="theme_set">Theme set</option>
                    </Select>
                  </Field>
                  <Field label="Name">
                    <Input
                      value={filters.name ?? ""}
                      onChange={(e) => updateFilter("name", e.target.value)}
                      placeholder="Contains…"
                    />
                  </Field>
                  <Field label="Release year">
                    <Input
                      type="number"
                      value={filters.release_year ?? ""}
                      onChange={(e) =>
                        updateFilter("release_year", e.target.value)
                      }
                    />
                  </Field>
                </>
              )}

              <div className="flex items-end sm:col-span-2 lg:col-span-3">
                <Button type="submit" disabled={loading} className="sm:w-auto">
                  {loading ? "Searching…" : "Search"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {submitted && activeFilterEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeFilterEntries.map(([key, value]) => (
              <Badge key={key} variant="outline" className="gap-1 pr-1">
                <span>
                  {FILTER_LABELS[key] ?? key}: {value}
                </span>
                <button
                  type="button"
                  onClick={() => removeFilter(key)}
                  className="rounded-full p-0.5 hover:bg-secondary"
                  aria-label={`Remove ${FILTER_LABELS[key] ?? key} filter`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            <Button type="button" variant="ghost" size="sm" onClick={clearAllFilters}>
              Clear filters
            </Button>
          </div>
        )}

        {submitted && activeFilterEntries.length === 0 && (
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Full catalog</Badge>
            <Button type="button" variant="ghost" size="sm" onClick={clearResults}>
              Clear
            </Button>
          </div>
        )}

        {!submitted && <BrowsePrompt />}

        {submitted && loading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        )}

        {submitted && !loading && results && results.total === 0 && (
          <EmptyState
            title="No matches found"
            description="Try adjusting or removing some filters to broaden your search."
          />
        )}

        {submitted && !loading && results && results.total > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {results.total} result{results.total !== 1 ? "s" : ""}
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {mode === "cars"
                ? (results.items as CarCardData[]).map((car) => (
                    <CarCard key={car.id} car={car} />
                  ))
                : (results.items as GroupCardData[]).map((g) => (
                    <GroupCard key={g.id} group={g} />
                  ))}
            </div>
            {results.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => runSearch(page - 1)}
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
                  onClick={() => runSearch(page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
