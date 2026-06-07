"use client";

import { Button } from "@/components/ui/button";

export function AdminExportButton() {
  return (
    <Button
      type="button"
      variant="secondary"
      onClick={async () => {
        const res = await fetch("/api/admin/export", { method: "POST" });
        if (!res.ok) {
          alert("Export failed");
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
  );
}
