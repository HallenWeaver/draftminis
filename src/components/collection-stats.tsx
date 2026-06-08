import { connection } from "next/server";
import { getCollectionStats } from "@/lib/collection-stats";

export async function CollectionStats() {
  // Read live DB counts at request time — avoid build-time cache from empty migrate DB.
  await connection();

  const { carCount, brandCount } = await getCollectionStats();

  return (
    <p className="mt-2 text-sm text-muted-foreground">
      {carCount} car{carCount !== 1 ? "s" : ""} · {brandCount} brand
      {brandCount !== 1 ? "s" : ""}
    </p>
  );
}
