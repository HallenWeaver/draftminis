"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { sortDiecastBrands } from "@/lib/diecast-brands";

export function AdminBrandsPanel({ brands: initialBrands }: { brands: string[] }) {
  const router = useRouter();
  const [brands, setBrands] = useState(initialBrands);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Could not add brand");
      return;
    }
    const data = await res.json();
    setBrands((prev) => sortDiecastBrands([...prev, data.name]));
    setName("");
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Diecast brands</CardTitle>
        <p className="text-sm text-muted-foreground">
          Registered brands for cars and groups. Pick from this list when adding
          inventory — typos are blocked.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="flex flex-wrap gap-2">
          {brands.map((brand) => (
            <li
              key={brand}
              className="rounded-full border border-border bg-secondary px-3 py-1 text-sm"
            >
              {brand}
            </li>
          ))}
        </ul>
        <form onSubmit={add} className="flex flex-col gap-2 sm:flex-row sm:items-start">
          <div className="flex-1 space-y-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New brand name"
              aria-label="New brand name"
              disabled={saving}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
          <Button type="submit" disabled={saving || !name.trim()}>
            {saving ? "Adding…" : "Add brand"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
