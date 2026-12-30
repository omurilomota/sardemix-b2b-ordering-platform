import { isAdmin } from "@/lib/auth";
import { AdminLogin } from "./AdminLogin";
import { AdminDashboard } from "./AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdmin();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1 className="text-3xl font-bold text-forest">Área da empresa</h1>
      {authed ? <AdminDashboard /> : <AdminLogin />}
    </div>
  );
}
