export interface StorageAdapter {
  save(
    buffer: Buffer,
    ext: string,
  ): Promise<{ storageKey: string; thumbnailKey: string }>;
  writeRaw(key: string, buffer: Buffer): Promise<void>;
  read(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
  getUrl(key: string): string;
}
