import { getCollectionStats } from "@/lib/collection-stats";

export async function CollectionStats() {
  const { carCount, brandCount } = await getCollectionStats();

  return (
    <p className="mt-2 text-sm text-muted-foreground">
      {carCount} car{carCount !== 1 ? "s" : ""} · {brandCount} brand
      {brandCount !== 1 ? "s" : ""}
    </p>
  );
}
