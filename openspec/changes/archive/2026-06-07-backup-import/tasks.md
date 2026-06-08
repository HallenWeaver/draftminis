## 1. Schema and validation

- [x] 1.1 Extend `src/lib/export.ts` with Zod schemas for import validation (schema_version 1)
- [x] 1.2 Add `src/lib/import.ts` to parse ZIP and validate structure + image presence

## 2. Storage and restore logic

- [x] 2.1 Add `writeRaw` to storage adapter for import (write bytes with existing keys)
- [x] 2.2 Implement full-replace restore: clear collection, insert rows preserving IDs, write images, reset sequences

## 3. API

- [x] 3.1 Add `POST /api/admin/import` (multipart upload, admin auth, confirm header)
- [x] 3.2 Return success summary or validation errors

## 4. Admin UI

- [x] 4.1 Add import button with file picker and replace confirmation on dashboard
- [x] 4.2 Show success/error feedback after import

## 5. Verification

- [x] 5.1 Manual test: export locally, import to empty or replace existing collection
- [x] 5.2 Run `npm run build`
