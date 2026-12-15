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
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [reprocessing, setReprocessing] = useState<number | null>(null);
  const [error, setError] = useState("");

  const base =
    entity === "cars"
      ? `/api/cars/${entityId}/photos`
      : `/api/groups/${entityId}/photos`;

  const uploadMany = async (files: File[]) => {
    setUploading(true);
    setError("");
    let failed = 0;

    for (let i = 0; i < files.length; i++) {
      setUploadProgress({ current: i + 1, total: files.length });
      const fd = new FormData();
      fd.append("file", files[i]);
      const res = await fetch(base, { method: "POST", body: fd });
      if (res.ok) {
        const p = await res.json();
        setPhotos((prev) => [...prev, p]);
      } else {
        failed++;
      }
    }

    setUploading(false);
    setUploadProgress(null);
    if (files.length - failed > 0) router.refresh();
    if (failed > 0) {
      setError(
        failed === files.length
          ? "Upload failed"
          : `${failed} of ${files.length} uploads failed`,
      );
    }
  };

  const remove = async (photoId: number) => {
    const res = await fetch(`${base}?photoId=${photoId}`, { method: "DELETE" });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      router.refresh();
    }
  };

  const reprocess = async (photoId: number) => {
    if (
      !confirm(
        "Re-process EXIF orientation for this photo? This overwrites the stored image.",
      )
    ) {
      return;
    }
    setReprocessing(photoId);
    setError("");
    const res = await fetch(`${base}/${photoId}/reprocess`, { method: "POST" });
    setReprocessing(null);
    if (res.ok) {
      const p = await res.json();
      setPhotos((prev) =>
        prev.map((x) =>
          x.id === photoId
            ? {
                ...x,
                url: p.url,
                thumbnailUrl: p.thumbnailUrl ?? x.thumbnailUrl,
              }
            : x,
        ),
      );
      router.refresh();
    } else {
      setError("Re-process failed");
    }
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-500">{error}</p>}
      <label className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded border border-dashed border-border px-4 py-3 text-sm hover:border-foreground/30">
        {uploadProgress
          ? `Uploading ${uploadProgress.current} of ${uploadProgress.total}…`
          : "Upload photos"}
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length > 0) uploadMany(files);
            e.target.value = "";
          }}
        />
      </label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p) => (
          <div
            key={p.id}
            className="relative aspect-square overflow-hidden rounded border border-border"
          >
            <Image
              src={p.thumbnailUrl}
              alt=""
              fill
              className="object-cover"
              unoptimized
            />
            <div className="absolute inset-x-1 bottom-1 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => reprocess(p.id)}
                disabled={reprocessing === p.id}
                className="min-h-8 rounded bg-black/70 px-2 py-1 text-xs text-white disabled:opacity-50"
              >
                {reprocessing === p.id ? "Processing…" : "Re-process"}
              </button>
              <button
                type="button"
                onClick={() => remove(p.id)}
                className="min-h-8 rounded bg-black/70 px-2 py-1 text-xs text-white"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
