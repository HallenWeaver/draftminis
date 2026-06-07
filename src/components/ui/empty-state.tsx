import { Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon = Search,
  title,
  description,
  className,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius)] border border-dashed border-border bg-card/50 px-6 py-12 text-center",
        className,
      )}
    >
      <div className="mb-4 rounded-full bg-secondary p-3">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <p className="font-heading text-lg font-semibold">{title}</p>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}

export function BrowsePrompt() {
  return (
    <EmptyState
      icon={Sparkles}
      title="Explore the collection"
      description="Click Search to browse the full catalog, or narrow results with the filters above."
    />
  );
}
