import { AdminShell } from "@/components/admin/shell";
import { ToastProvider } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { admin, db } = await requireAdmin();
  const { count } = admin.can("reviews") ? await db.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending") : { count: 0 };
  return <ToastProvider><AdminShell name={admin.name} role={admin.isSuper ? "Super Admin" : "Catalogue Manager"} isSuper={admin.isSuper} permissions={admin.permissions} pendingReviews={count ?? 0}>{children}</AdminShell></ToastProvider>;
}
