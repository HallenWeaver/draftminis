const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

const SIGNATURES: { mime: string; bytes: number[] }[] = [
  { mime: "image/jpeg", bytes: [0xff, 0xd8, 0xff] },
  { mime: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47] },
  { mime: "image/webp", bytes: [0x52, 0x49, 0x46, 0x46] },
  { mime: "image/gif", bytes: [0x47, 0x49, 0x46] },
];

export function validateImageBuffer(buffer: Buffer): {
  valid: boolean;
  mime?: string;
  error?: string;
} {
  if (buffer.length > MAX_BYTES) {
    return { valid: false, error: "File exceeds 10 MB limit" };
  }
  if (buffer.length < 12) {
    return { valid: false, error: "File too small to be a valid image" };
  }
  for (const sig of SIGNATURES) {
    if (sig.bytes.every((b, i) => buffer[i] === b)) {
      return { valid: true, mime: sig.mime };
    }
  }
  return { valid: false, error: "Unsupported or invalid image format" };
}

export function extFromMime(mime: string): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  return map[mime] ?? "bin";
}
