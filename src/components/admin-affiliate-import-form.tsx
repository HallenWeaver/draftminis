"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/label";
import { AFFILIATE_PLATFORM_SEED } from "@/lib/affiliate/constants";
import type { AffiliatePlatformKey } from "@/lib/db/schema";

export function AdminAffiliateImportForm() {
  const [platform, setPlatform] = useState<AffiliatePlatformKey>("amazon_br");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("file") as HTMLInputElement;
    const file = fileInput.files?.[0];
    if (!file) {
      setMessage("Choose a CSV file");
      return;
    }
    setBusy(true);
    setMessage("");
    const body = new FormData();
    body.set("platform", platform);
    body.set("file", file);
    const res = await fetch("/api/admin/affiliates/import", {
      method: "POST",
      body,
    });
    setBusy(false);
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error ?? "Import failed");
      return;
    }
    setMessage(`Imported ${data.rows} row(s) for ${data.platform}.`);
    form.reset();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Field label="Platform">
        <Select
          value={platform}
          onChange={(e) => setPlatform(e.target.value as AffiliatePlatformKey)}
        >
          {AFFILIATE_PLATFORM_SEED.map((p) => (
            <option key={p.key} value={p.key}>
              {p.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="CSV file">
        <input
          name="file"
          type="file"
          accept=".csv,text/csv"
          className="block w-full text-sm text-muted-foreground"
          required
        />
      </Field>
      <p className="text-xs text-muted-foreground">
        Headers: date, orders, revenue_cents (or revenue), commission_cents (or
        commission), clicks (optional).
      </p>
      <Button type="submit" disabled={busy}>
        {busy ? "Importing…" : "Import report"}
      </Button>
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </form>
  );
}
