"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface Photo {
  id: number;
  url: string;
  thumbnailUrl: string;
  sortOrder: number;
}

export function AdminPhotoUpload({
  entity,
  entityId,
  photos: initialPhotos,
}: {
  entity: "cars" | "groups";
  entityId: number;
  photos: Photo[];
}) {
  const router = useRouter();
  const [photos, setPhotos] = useState(initialPhotos);
  const [uploading, setUploading] = useState(false);

  const base = entity === "cars" ? `/api/cars/${entityId}/photos` : `/api/groups/${entityId}/photos`;

  const upload = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(base, { method: "POST", body: fd });
    setUploading(false);
    if (res.ok) {
      router.refresh();
      const p = await res.json();
      setPhotos((prev) => [...prev, p]);
    } else {
      alert("Upload failed");
    }
  };

  const remove = async (photoId: number) => {
    const res = await fetch(`${base}?photoId=${photoId}`, { method: "DELETE" });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <label className="inline-block cursor-pointer rounded border border-dashed border-border px-4 py-2 text-sm hover:border-primary">
        {uploading ? "Uploading…" : "Upload photo"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
          }}
        />
      </label>
      <div className="grid grid-cols-3 gap-3">
        {photos.map((p) => (
          <div key={p.id} className="relative aspect-square overflow-hidden rounded border border-border">
            <Image src={p.thumbnailUrl} alt="" fill className="object-cover" unoptimized />
            <button
              type="button"
              onClick={() => remove(p.id)}
              className="absolute right-1 top-1 rounded bg-black/70 px-2 py-0.5 text-xs text-white"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
