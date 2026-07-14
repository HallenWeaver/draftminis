"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminFormActions } from "@/components/admin-form-actions";
import { Button } from "@/components/ui/button";
import {
  AFFILIATE_CATEGORIES,
  type AffiliateCategory,
  type AffiliateStatus,
} from "@/lib/db/schema";
import { AFFILIATE_CATEGORY_LABELS } from "@/lib/affiliate/constants";
import type { AffiliateProductJson } from "@/lib/affiliate/products";
import {
  centsToReaisInput,
  reaisToCents,
} from "@/lib/affiliate/pricing";

export function AdminAffiliateForm({
  initial,
  isPendingQueue = false,
}: {
  initial?: AffiliateProductJson;
  isPendingQueue?: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    affiliateUrl: initial?.affiliateUrl ?? "",
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    priceReais: centsToReaisInput(initial?.priceCents),
    originalPriceReais: centsToReaisInput(initial?.originalPriceCents),
    imageUrl: initial?.imageUrl ?? "",
    category: (initial?.category ?? "diecast") as AffiliateCategory,
    status: (initial?.status ?? "approved") as AffiliateStatus,
    adminNotes: initial?.adminNotes ?? "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [refetching, setRefetching] = useState(false);

  const save = async (e: React.FormEvent, overrideStatus?: AffiliateStatus) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const priceCents = reaisToCents(form.priceReais);
    const originalPriceCents = reaisToCents(form.originalPriceReais);

    const payload = {
      affiliateUrl: form.affiliateUrl,
      title: form.title,
      description: form.description || null,
      priceCents,
      originalPriceCents,
      imageUrl: form.imageUrl || null,
      category: form.category,
      status: overrideStatus ?? form.status,
      adminNotes: form.adminNotes || null,
      fetchMetadata: !initial?.id,
    };

    const url = initial?.id
      ? `/api/affiliate-products/${initial.id}`
      : "/api/affiliate-products";
    const method = initial?.id ? "PATCH" : "POST";
    const body = initial?.id
      ? {
          title: payload.title,
          description: payload.description,
          priceCents: payload.priceCents,
          originalPriceCents: payload.originalPriceCents,
          imageUrl: payload.imageUrl,
          category: payload.category,
          status: payload.status,
          adminNotes: payload.adminNotes,
          affiliateUrl: payload.affiliateUrl,
        }
      : payload;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Save failed");
      return;
    }
    const data = await res.json();
    router.push(`/admin/affiliates/${data.id ?? initial?.id}`);
    router.refresh();
  };

  const refetch = async () => {
    if (!initial?.id) return;
    setRefetching(true);
    setError("");
    const res = await fetch(`/api/affiliate-products/${initial.id}/refetch`, {
      method: "POST",
    });
    setRefetching(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Refetch failed");
      return;
    }
    const data = await res.json();
    setForm((f) => ({
      ...f,
      title: data.title ?? f.title,
      description: data.description ?? "",
      priceReais: centsToReaisInput(data.priceCents),
      originalPriceReais: centsToReaisInput(data.originalPriceCents),
      imageUrl: data.imageUrl ?? "",
    }));
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{initial?.id ? "Edit product" : "New product"}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Field label="Affiliate URL">
            <Input
              type="url"
              required
              value={form.affiliateUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, affiliateUrl: e.target.value }))
              }
            />
          </Field>
          {initial?.id && (
            <Button
              type="button"
              variant="secondary"
              onClick={refetch}
              disabled={refetching}
            >
              {refetching ? "Fetching…" : "Re-fetch metadata"}
            </Button>
          )}
          <Field label="Title">
            <Input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </Field>
          <Field label="Description">
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              rows={4}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sale price (R$)">
              <Input
                inputMode="decimal"
                placeholder="49,90"
                value={form.priceReais}
                onChange={(e) =>
                  setForm((f) => ({ ...f, priceReais: e.target.value }))
                }
              />
            </Field>
            <Field label="Original price (R$)">
              <Input
                inputMode="decimal"
                placeholder="59,90"
                value={form.originalPriceReais}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    originalPriceReais: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <Field label="Category">
            <Select
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  category: e.target.value as AffiliateCategory,
                }))
              }
            >
              {AFFILIATE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {AFFILIATE_CATEGORY_LABELS[c]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Image URL">
            <Input
              type="url"
              value={form.imageUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, imageUrl: e.target.value }))
              }
            />
          </Field>
          {!isPendingQueue && (
            <Field label="Status">
              <Select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    status: e.target.value as AffiliateStatus,
                  }))
                }
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="archived">Archived</option>
              </Select>
            </Field>
          )}
          <Field label="Admin notes">
            <Textarea
              value={form.adminNotes}
              onChange={(e) =>
                setForm((f) => ({ ...f, adminNotes: e.target.value }))
              }
              rows={2}
            />
          </Field>
          {initial?.submitterNote && (
            <Field label="Submitter note">
              <p className="text-sm text-muted-foreground">
                {initial.submitterNote}
              </p>
            </Field>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      <AdminFormActions saving={saving} label="Save" />
      {isPendingQueue && initial?.id && (
        <div className="flex gap-2">
          <Button
            type="button"
            disabled={saving}
            onClick={(e) => save(e, "approved")}
          >
            Approve
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={saving}
            onClick={(e) => save(e, "rejected")}
          >
            Reject
          </Button>
        </div>
      )}
    </form>
  );
}

