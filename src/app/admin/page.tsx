import { getCurrentSession } from "@/lib/auth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getCurrentSession();
  return <AdminDashboard initialIsAdmin={session?.role === "ADMIN"} />;
}
