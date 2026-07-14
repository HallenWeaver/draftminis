"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { AffiliatePlatformKey } from "@/lib/db/schema";

export function SyncClicksButton({
  platform,
}: {
  platform?: AffiliatePlatformKey;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const run = async () => {
    setBusy(true);
    setMessage("");
    const res = await fetch("/api/admin/affiliates/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "clicks",
        ...(platform ? { platform } : {}),
      }),
    });
    setBusy(false);
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error ?? "Sync failed");
      return;
    }
    const total = (data.results as { rows: number }[]).reduce(
      (sum, r) => sum + r.rows,
      0,
    );
    setMessage(`Synced ${total} click snapshot row(s).`);
  };

  return (
    <div className="space-y-1">
      <Button type="button" variant="secondary" disabled={busy} onClick={run}>
        {busy ? "Syncing…" : platform ? "Sync clicks" : "Sync all click metrics"}
      </Button>
      {message && <p className="text-xs text-muted-foreground">{message}</p>}
    </div>
  );
}
