"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function AdminExportButton() {
  const [error, setError] = useState("");

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="secondary"
        onClick={async () => {
          setError("");
          const res = await fetch("/api/admin/export", { method: "POST" });
          if (!res.ok) {
            setError("Export failed");
            return;
          }
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `draftminis-backup-${Date.now()}.zip`;
          a.click();
          URL.revokeObjectURL(url);
        }}
      >
        Download backup
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
