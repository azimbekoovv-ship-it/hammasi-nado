import { AdminDashboard } from "@/components/AdminDashboard";
import { isNeonConfigured } from "@/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      storageMode={isNeonConfigured() ? "neon" : "local"}
    />
  );
}
