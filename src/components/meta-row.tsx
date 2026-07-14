import type { ReactNode } from "react";

export function MetaRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="col-span-2 grid grid-cols-subgrid gap-x-4 border-b border-border py-2 last:border-b-0">
      <dt className="text-left text-sm text-muted-foreground">{label}</dt>
      <dd className="text-left text-sm">{value}</dd>
    </div>
  );
}
