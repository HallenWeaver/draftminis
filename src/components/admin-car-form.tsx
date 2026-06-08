"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminFormActions } from "@/components/admin-form-actions";
import { BODY_TYPES, sortBodyTypes } from "@/lib/body-types";
import { sortDiecastBrands } from "@/lib/diecast-brands";

export interface CarFormData {
  id?: number;
  diecastBrand: string;
  make: string;
  model: string;
  bodyType?: string | null;
  color?: string | null;
  productSeries?: string | null;
  releaseYear?: number | null;
  acquiredYear?: number | null;
  scale?: string | null;
  castingName?: string | null;
  notes?: string | null;
}

export function AdminCarForm({
  initial,
  bodyTypes = [...BODY_TYPES],
  diecastBrands = [],
}: {
  initial?: CarFormData;
  bodyTypes?: string[];
  diecastBrands?: string[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<CarFormData>(
    initial ?? {
      diecastBrand: "",
      make: "",
      model: "",
    },
  );
  const bodyTypeOptions = useMemo(() => {
    const options = new Set(bodyTypes);
    if (initial?.bodyType) options.add(initial.bodyType);
    if (form.bodyType) options.add(form.bodyType);
    return sortBodyTypes([...options]);
  }, [bodyTypes, initial?.bodyType, form.bodyType]);
  const brandOptions = useMemo(() => {
    const options = new Set(diecastBrands);
    if (initial?.diecastBrand) options.add(initial.diecastBrand);
    if (form.diecastBrand) options.add(form.diecastBrand);
    return sortDiecastBrands([...options]);
  }, [diecastBrands, initial?.diecastBrand, form.diecastBrand]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const url = initial?.id ? `/api/cars/${initial.id}` : "/api/cars";
    const method = initial?.id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        releaseYear: form.releaseYear ? Number(form.releaseYear) : null,
        acquiredYear: form.acquiredYear ? Number(form.acquiredYear) : null,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Save failed");
      return;
    }
    const data = await res.json();
    const carId = data.id ?? initial?.id;
    router.push(carId ? `/admin/cars/${carId}` : "/admin/cars");
    router.refresh();
  };

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>{initial?.id ? "Edit car" : "Add car"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-4 pb-20 md:pb-0">
          <Field label="Diecast brand">
            <Select
              value={form.diecastBrand}
              onChange={(e) =>
                setForm({ ...form, diecastBrand: e.target.value })
              }
              required
            >
              <option value="" disabled>
                Select brand…
              </option>
              {brandOptions.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Make">
            <Input
              value={form.make}
              onChange={(e) => setForm({ ...form, make: e.target.value })}
              required
            />
          </Field>
          <Field label="Model">
            <Input
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              required
            />
          </Field>
          <Field label="Product series">
            <Input
              value={form.productSeries ?? ""}
              onChange={(e) =>
                setForm({ ...form, productSeries: e.target.value || null })
              }
            />
          </Field>
          <Field label="Color">
            <Input
              value={form.color ?? ""}
              onChange={(e) =>
                setForm({ ...form, color: e.target.value || null })
              }
            />
          </Field>
          <Field label="Body type">
            <Select
              value={form.bodyType ?? ""}
              onChange={(e) =>
                setForm({ ...form, bodyType: e.target.value || null })
              }
            >
              <option value="">—</option>
              {bodyTypeOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Release year">
            <Input
              type="number"
              value={form.releaseYear ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  releaseYear: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
          </Field>
          <Field label="In collection since">
            <Input
              type="number"
              value={form.acquiredYear ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  acquiredYear: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
          </Field>
          <Field label="Scale">
            <Input
              value={form.scale ?? ""}
              onChange={(e) =>
                setForm({ ...form, scale: e.target.value || null })
              }
            />
          </Field>
          <Field label="Casting name">
            <Input
              value={form.castingName ?? ""}
              onChange={(e) =>
                setForm({ ...form, castingName: e.target.value || null })
              }
            />
          </Field>
          <Field label="Notes">
            <Textarea
              rows={3}
              value={form.notes ?? ""}
              onChange={(e) =>
                setForm({ ...form, notes: e.target.value || null })
              }
            />
          </Field>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <AdminFormActions saving={saving} />
        </form>
      </CardContent>
    </Card>
  );
}
