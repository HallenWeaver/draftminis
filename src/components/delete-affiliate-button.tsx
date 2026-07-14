"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function DeleteAffiliateButton({ id }: { id: number }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    if (!confirm("Delete this affiliate product?")) return;
    setDeleting(true);
    const res = await fetch(`/api/affiliate-products/${id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.ok) return;
    router.push("/admin/affiliates");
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
      {deleting ? "Deleting…" : "Delete product"}
    </Button>
  );
}
