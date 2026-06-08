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
import {
  CAR_COLOR_FINISHES,
  type CarColorKey,
  colorKeyLabel,
  finishLabelEn,
} from "@/lib/car-colors";
import { sortDiecastBrands } from "@/lib/diecast-brands";

export interface CarFormData {
  id?: number;
  diecastBrand: string;
  make: string;
  model: string;
  bodyType?: string | null;
  colorKey?: string | null;
  colorKeySecondary?: string | null;
  colorFinish?: string | null;
  colorName?: string | null;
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
  colorKeys = [],
}: {
  initial?: CarFormData;
  bodyTypes?: string[];
  diecastBrands?: string[];
  colorKeys?: CarColorKey[];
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

  const clearAllowed = form.colorFinish === "clear";
  const secondaryOptions = useMemo(
    () => colorKeys.filter((key) => key !== "multicolor" && key !== form.colorKey),
    [colorKeys, form.colorKey],
  );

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
            <Select
              value={form.colorKey ?? ""}
              onChange={(e) => {
                const nextKey = e.target.value || null;
                setForm({
                  ...form,
                  colorKey: nextKey,
                  colorKeySecondary:
                    nextKey === "multicolor" ? null : form.colorKeySecondary,
                });
              }}
            >
              <option value="">—</option>
              {colorKeys.map((key) => (
                <option key={key} value={key}>
                  {colorKeyLabel("en", key)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Color 2">
            <Select
              value={form.colorKeySecondary ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  colorKeySecondary: e.target.value || null,
                })
              }
              disabled={!form.colorKey || form.colorKey === "multicolor"}
            >
              <option value="">—</option>
              {secondaryOptions.map((key) => (
                <option key={key} value={key}>
                  {colorKeyLabel("en", key)}
                </option>
              ))}
            </Select>
            <p className="mt-1 text-xs text-muted-foreground">
              Optional second color for two-tone or livery cars.
            </p>
          </Field>
          <Field label="Finish">
            <Select
              value={form.colorFinish ?? ""}
              onChange={(e) =>
                setForm({ ...form, colorFinish: e.target.value || null })
              }
            >
              <option value="">Standard gloss</option>
              {CAR_COLOR_FINISHES.map((finish) => (
                <option key={finish} value={finish}>
                  {finishLabelEn(finish)}
                </option>
              ))}
            </Select>
          </Field>
          {clearAllowed && !form.colorKey && (
            <p className="text-xs text-muted-foreground">
              Clear finish may be set without a color.
            </p>
          )}
          <Field label="Paint name">
            <Input
              value={form.colorName ?? ""}
              onChange={(e) =>
                setForm({ ...form, colorName: e.target.value || null })
              }
              placeholder="Optional OEM name"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Shown on the public detail page only; not used in search or
              filters.
            </p>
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
