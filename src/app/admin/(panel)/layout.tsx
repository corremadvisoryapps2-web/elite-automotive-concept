import { AdminShell } from "@/components/admin/shell";
import { ToastProvider } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { admin, db } = await requireAdmin();
  const [{ count }, { count: asks }] = await Promise.all([admin.can("reviews") ? db.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending") : { count: 0 }, admin.can("enquiries") ? db.from("enquiries").select("id", { count: "exact", head: true }).eq("is_done", false) : { count: 0 }]);
  return <ToastProvider><AdminShell name={admin.name} role={admin.isSuper ? "Super Admin" : "Catalogue Manager"} isSuper={admin.isSuper} permissions={admin.permissions} pendingReviews={count ?? 0} newEnquiries={asks ?? 0}>{children}</AdminShell></ToastProvider>;
}
