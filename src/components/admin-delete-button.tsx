"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function AdminDeleteButton({
  confirm: confirmMessage,
  endpoint,
  redirectTo,
  label,
}: {
  confirm: string;
  endpoint: string;
  redirectTo: string;
  label: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    if (!window.confirm(confirmMessage)) return;
    setDeleting(true);
    const res = await fetch(endpoint, { method: "DELETE" });
    setDeleting(false);
    if (!res.ok) return;
    router.push(redirectTo);
    router.refresh();
  };

  return (
    <Button
      type="button"
      variant="ghost"
      className="text-destructive"
      onClick={remove}
      disabled={deleting}
    >
      {deleting ? "Deleting…" : label}
    </Button>
  );
}
