"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { GroupType } from "@/lib/db/schema";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminFormActions } from "@/components/admin-form-actions";
import { sortDiecastBrands } from "@/lib/diecast-brands";

export interface GroupFormData {
  id?: number;
  name: string;
  groupType: GroupType;
  diecastBrand: string;
  releaseYear?: number | null;
  notes?: string | null;
}

export function AdminGroupForm({
  initial,
  diecastBrands = [],
}: {
  initial?: GroupFormData;
  diecastBrands?: string[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<GroupFormData>(
    initial ?? {
      name: "",
      groupType: "pack",
      diecastBrand: "",
    },
  );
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
    const url = initial?.id ? `/api/groups/${initial.id}` : "/api/groups";
    const method = initial?.id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        releaseYear: form.releaseYear ? Number(form.releaseYear) : null,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Save failed");
      return;
    }
    const data = await res.json();
    const groupId = data.id ?? initial?.id;
    router.push(groupId ? `/admin/groups/${groupId}` : "/admin/groups");
    router.refresh();
  };

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>{initial?.id ? "Edit group" : "Add group"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-4 pb-20 md:pb-0">
          <Field label="Name">
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </Field>
          <Field label="Type">
            <Select
              value={form.groupType}
              onChange={(e) =>
                setForm({ ...form, groupType: e.target.value as GroupType })
              }
            >
              <option value="pack">Pack</option>
              <option value="bundle">Bundle</option>
              <option value="theme_set">Theme set</option>
            </Select>
          </Field>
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
