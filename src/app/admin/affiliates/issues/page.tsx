import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminAffiliateIssuesList } from "@/components/admin-affiliate-issues-list";
import { listReports } from "@/lib/affiliate/reports";

export default async function AdminAffiliateIssuesPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const reports = await listReports("open");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-medium">Affiliate issues</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Visitor reports of broken links, ended sales, or wrong prices. Products
          stay live until you archive or fix them.
        </p>
      </div>
      <AdminAffiliateIssuesList initialReports={reports} />
    </div>
  );
}
