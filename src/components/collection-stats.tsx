import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { getCollectionStats } from "@/lib/collection-stats";

export async function CollectionStats() {
  await connection();

  const { carCount, brandCount } = await getCollectionStats();
  const t = await getTranslations("footer");

  return (
    <p className="mt-2 text-sm text-muted-foreground">
      {t("cars", { count: carCount })} · {t("brands", { count: brandCount })}
    </p>
  );
}
