"use client";

import { useRouter } from "next/navigation";

export function DeleteGroupButton({ groupId }: { groupId: number }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-sm text-red-500 hover:underline"
      onClick={async () => {
        if (!confirm("Delete this group? Cars will not be deleted.")) return;
        const res = await fetch(`/api/groups/${groupId}`, { method: "DELETE" });
        if (res.ok) {
          router.push("/admin/groups");
          router.refresh();
        }
      }}
    >
      Delete group
    </button>
  );
}
