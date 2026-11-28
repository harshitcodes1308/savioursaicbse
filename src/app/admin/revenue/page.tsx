import { getAdminEmail } from "@/lib/admin-auth";
import { getRevenueData } from "@/lib/admin";
import RevenueDashboard from "./RevenueDashboard";
import { parseRevenuePeriod } from "@/lib/admin-period";

export const dynamic = "force-dynamic";

export default async function AdminRevenuePage({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string }> }) {
  if (!(await getAdminEmail())) return null;
  const period = parseRevenuePeriod(await searchParams);
  const data = await getRevenueData(period);
  return <RevenueDashboard data={data} period={period} />;
}
