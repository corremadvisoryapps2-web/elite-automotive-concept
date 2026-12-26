import type { Metadata } from "next";
import { PageHead } from "@/components/admin/parts";
import { UserManager } from "@/components/admin/user-forms";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Admin users" };
export default async function UsersPage() {
  const { admin, db } = await requireAdmin("super");
  const [users, perms] = await Promise.all([db.from("admin_profiles").select("*, admin_permissions(permission_id)").order("created_at"), db.from("permissions").select("*, role_permissions(role_id, is_default)").neq("id", "gallery").order("sort_order")]);
  if (users.error || perms.error) throw new Error("users");
  return (
    <><PageHead title="Admin Users" text="Super Admins can do everything. Catalogue Managers only see the areas you tick." />
      <UserManager me={admin.id} users={users.data.map((u) => ({ id: u.id, email: u.email, full_name: u.full_name, role_id: u.role_id, is_active: u.is_active, last: u.last_login_at ? formatDateTime(u.last_login_at) : "never", permissions: u.admin_permissions.map((p) => p.permission_id) }))}
        perms={perms.data.map((p) => ({ id: p.id, name: p.name, description: p.description, isDefault: p.role_permissions.some((r) => r.role_id === "catalogue_manager" && r.is_default) }))} /></>
  );
}
