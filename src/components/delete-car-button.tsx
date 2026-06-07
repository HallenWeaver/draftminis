"use client";

import { useRouter } from "next/navigation";

export function DeleteCarButton({ carId }: { carId: number }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-sm text-red-500 hover:underline"
      onClick={async () => {
        if (!confirm("Delete this car and all its photos?")) return;
        const res = await fetch(`/api/cars/${carId}`, { method: "DELETE" });
        if (res.ok) {
          router.push("/admin/cars");
          router.refresh();
        }
      }}
    >
      Delete car
    </button>
  );
}
