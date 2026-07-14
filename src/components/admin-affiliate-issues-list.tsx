"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { AFFILIATE_REPORT_REASON_LABELS } from "@/lib/affiliate/constants";
import type { AffiliateReportJson } from "@/lib/affiliate/reports";

export function AdminAffiliateIssuesList({
  initialReports,
}: {
  initialReports: AffiliateReportJson[];
}) {
  const router = useRouter();
  const [reports, setReports] = useState(initialReports);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const updateStatus = async (
    id: number,
    status: "resolved" | "dismissed",
  ) => {
    setBusyId(id);
    setError("");
    const res = await fetch(`/api/affiliate-reports/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusyId(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Update failed");
      return;
    }
    setReports((list) => list.filter((r) => r.id !== id));
    router.refresh();
  };

  if (reports.length === 0) {
    return (
      <EmptyState
        title="No open issues"
        description="Visitor reports about broken links or ended sales will show up here."
      />
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {reports.length} open issue(s)
      </p>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {reports.map((report) => (
        <Card key={report.id} className="space-y-3 p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <p className="font-medium">
                {report.productTitle ?? `Product #${report.productId}`}
              </p>
              <p className="text-sm text-muted-foreground">
                {AFFILIATE_REPORT_REASON_LABELS[report.reason] ?? report.reason}
                {report.productStatus ? ` · ${report.productStatus}` : ""}
                {" · "}
                {new Date(report.createdAt).toLocaleString()}
              </p>
              {report.note && (
                <p className="text-sm text-card-foreground whitespace-pre-wrap">
                  {report.note}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/admin/affiliates/${report.productId}`}
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                Edit product
              </Link>
              <Button
                type="button"
                size="sm"
                disabled={busyId === report.id}
                onClick={() => updateStatus(report.id, "resolved")}
              >
                Resolve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={busyId === report.id}
                onClick={() => updateStatus(report.id, "dismissed")}
              >
                Dismiss
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
