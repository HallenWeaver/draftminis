import type { GroupType } from "./db/schema";

export const GROUP_TYPE_LABELS: Record<GroupType, string> = {
  pack: "Pack",
  bundle: "Bundle",
  theme_set: "Theme set",
};

export function groupTypeLabel(type: GroupType | string): string {
  return GROUP_TYPE_LABELS[type as GroupType] ?? type;
}
