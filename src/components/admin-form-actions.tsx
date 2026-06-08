"use client";

import { Button } from "@/components/ui/button";

export function AdminFormActions({
  saving,
  label = "Save",
}: {
  saving: boolean;
  label?: string;
}) {
  return (
    <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none md:pb-0">
      <Button
        type="submit"
        disabled={saving}
        className="min-h-11 w-full md:w-auto"
      >
        {saving ? "Saving…" : label}
      </Button>
    </div>
  );
}
