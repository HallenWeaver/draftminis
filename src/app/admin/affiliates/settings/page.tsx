import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { listPlatforms } from "@/lib/affiliate/products";
import { listAdapterStatuses } from "@/lib/affiliate/adapters";
import type { AffiliatePlatformKey } from "@/lib/db/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SyncClicksButton } from "@/components/admin-affiliate-sync-button";
import { AdminAffiliateImportForm } from "@/components/admin-affiliate-import-form";

export default async function AdminAffiliatesSettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const adapters = listAdapterStatuses();
  const platforms = await listPlatforms();

  const byKey = Object.fromEntries(adapters.map((a) => [a.platformKey, a]));

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-medium">Affiliate settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Platform credentials</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Store API keys as Fly secrets (never in the database or git). Set the
            env vars below, then redeploy.
          </p>
          {platforms.map((platform) => {
            const status = byKey[platform.key];
            return (
              <div
                key={platform.id}
                className="space-y-2 rounded border border-border px-3 py-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{platform.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {status?.configured
                      ? "Configured"
                      : status?.syncMode === "import"
                        ? "CSV import"
                        : "Not configured"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{status?.message}</p>
                {status && status.envKeys.length > 0 && (
                  <p className="font-mono text-xs text-muted-foreground">
                    {status.envKeys.join(", ")}
                  </p>
                )}
                <SyncClicksButton
                  platform={platform.key as AffiliatePlatformKey}
                />
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Import portal report (CSV)</CardTitle>
        </CardHeader>
        <CardContent>
          <AdminAffiliateImportForm />
        </CardContent>
      </Card>
    </div>
  );
}
