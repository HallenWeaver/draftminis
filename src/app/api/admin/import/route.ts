import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { ImportError, restoreBackup } from "@/lib/import";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  if (req.headers.get("X-Import-Confirm") !== "replace") {
    return jsonError(
      "Import requires confirmation header X-Import-Confirm: replace",
      400,
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return jsonError("Expected multipart form data", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return jsonError("Missing backup file", 400);
  }

  if (!file.name.toLowerCase().endsWith(".zip")) {
    return jsonError("Backup file must be a .zip archive", 400);
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const summary = await restoreBackup(buffer);
    return jsonOk({
      message: "Collection restored successfully",
      ...summary,
    });
  } catch (err) {
    if (err instanceof ImportError) {
      return jsonError(err.message, 400);
    }
    console.error("Import failed:", err);
    return jsonError("Import failed unexpectedly", 500);
  }
}
