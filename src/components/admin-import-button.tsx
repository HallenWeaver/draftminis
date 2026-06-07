"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AdminImportButton() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const onFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const confirmed = window.confirm(
      "This will REPLACE your entire collection with the backup file. All current cars, groups, and photos will be removed. Continue?",
    );
    if (!confirmed) return;

    setImporting(true);
    setMessage(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "X-Import-Confirm": "replace" },
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({
          type: "error",
          text: data.error ?? "Import failed",
        });
        return;
      }

      setMessage({
        type: "success",
        text: `Restored ${data.cars} cars, ${data.groups} groups, and ${data.photos} photos.`,
      });
      router.refresh();
    } catch {
      setMessage({ type: "error", text: "Import failed unexpectedly" });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept=".zip,application/zip"
        className="hidden"
        onChange={onFileSelected}
      />
      <Button
        type="button"
        variant="secondary"
        disabled={importing}
        onClick={() => inputRef.current?.click()}
      >
        {importing ? "Importing…" : "Restore backup"}
      </Button>
      {message && (
        <p
          className={
            message.type === "success"
              ? "text-sm text-green-600 dark:text-green-400"
              : "text-sm text-red-500"
          }
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
