import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import type { StorageAdapter } from "./types";

export class LocalDiskStorageAdapter implements StorageAdapter {
  constructor(private basePath: string) {}

  private resolve(key: string) {
    const safe = path.basename(key);
    return path.join(this.basePath, safe);
  }

  async ensureDir() {
    await fs.mkdir(this.basePath, { recursive: true });
  }

  getUrl(key: string): string {
    return `/api/files/${encodeURIComponent(key)}`;
  }

  async save(buffer: Buffer, ext: string) {
    await this.ensureDir();
    const storageKey = `${uuidv4()}.${ext}`;
    const thumbnailKey = `${uuidv4()}_thumb.${ext}`;
    // Apply EXIF orientation (common on mobile camera photos).
    const oriented = await sharp(buffer).rotate().toBuffer();
    await fs.writeFile(this.resolve(storageKey), oriented);
    const thumb = await sharp(oriented)
      .resize(400, 400, { fit: "cover", position: "centre" })
      .toBuffer();
    await fs.writeFile(this.resolve(thumbnailKey), thumb);
    return { storageKey, thumbnailKey };
  }

  async writeRaw(key: string, buffer: Buffer) {
    await this.ensureDir();
    await fs.writeFile(this.resolve(key), buffer);
  }

  async read(key: string): Promise<Buffer | null> {
    try {
      return await fs.readFile(this.resolve(key));
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await fs.unlink(this.resolve(key));
    } catch {
      // ignore missing
    }
  }
}

let adapter: LocalDiskStorageAdapter | null = null;

export function getStorage(): LocalDiskStorageAdapter {
  if (!adapter) {
    const base =
      process.env.STORAGE_PATH ??
      path.join(process.cwd(), "storage", "uploads");
    adapter = new LocalDiskStorageAdapter(base);
  }
  return adapter;
}
