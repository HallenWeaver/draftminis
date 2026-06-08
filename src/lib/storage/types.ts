export interface StorageAdapter {
  save(
    buffer: Buffer,
    ext: string,
  ): Promise<{ storageKey: string; thumbnailKey: string }>;
  reprocessPhoto(
    storageKey: string,
    thumbnailKey: string | null,
  ): Promise<void>;
  writeRaw(key: string, buffer: Buffer): Promise<void>;
  read(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
  getUrl(key: string): string;
}
