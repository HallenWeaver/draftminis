import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";
import type { GroupType } from "@/lib/db/schema";
import { Badge } from "@/components/ui/badge";

const TYPE_LABELS: Record<GroupType, string> = {
  pack: "Pack",
  bundle: "Bundle",
  theme_set: "Theme set",
};

export interface GroupCardData {
  id: number;
  name: string;
  groupType: GroupType;
  diecastBrand: string;
  releaseYear?: number | null;
  photos: { thumbnailUrl: string }[];
}

export function GroupCard({ group }: { group: GroupCardData }) {
  const thumb = group.photos[0]?.thumbnailUrl;

  return (
    <Link
      href={`/groups/${group.id}`}
      className="card-hover group block min-w-[140px] snap-start overflow-hidden rounded-[var(--radius)] border border-border bg-card sm:min-w-0"
    >
      <div className="relative aspect-[4/3] bg-secondary">
        {thumb ? (
          <Image
            src={thumb}
            alt={group.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 25vw"
            unoptimized
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <Package className="h-8 w-8 opacity-40" />
            <span className="text-xs">No photo</span>
          </div>
        )}
        <Badge className="absolute left-2 top-2">{TYPE_LABELS[group.groupType]}</Badge>
      </div>
      <div className="space-y-2 p-3">
        <p className="text-xs text-muted-foreground">{group.diecastBrand}</p>
        <p className="font-heading font-semibold leading-tight text-card-foreground">
          {group.name}
        </p>
        {group.releaseYear && (
          <p className="text-xs text-muted-foreground">{group.releaseYear}</p>
        )}
      </div>
    </Link>
  );
}
