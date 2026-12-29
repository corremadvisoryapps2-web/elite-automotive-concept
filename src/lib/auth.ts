import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { sessionDb } from "./supabase/server";

export type Permission = "products" | "stock" | "media" | "reviews" | "categories" | "vehicles" | "content" | "analytics" | "settings" | "enquiries";
export type Admin = { id: string; email: string; name: string; role: string; isSuper: boolean; permissions: string[]; can: (p: Permission) => boolean };

/** The signed-in admin, checked with the login server and the database. Null for everyone else. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const db = await sessionDb();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  const { data: p } = await db.from("admin_profiles").select("id, email, full_name, role_id, is_active, admin_permissions(permission_id)").eq("id", user.id).maybeSingle();
  if (!p?.is_active) return null;
  const isSuper = p.role_id === "super_admin";
  const permissions = p.admin_permissions.map((x) => x.permission_id);
  return { id: p.id, email: p.email, name: p.full_name || p.email, role: p.role_id, isSuper, permissions, can: (x) => isSuper || permissions.includes(x) };
});

/** For admin pages: sends strangers to the login page and staff without the permission to the dashboard. */
export async function requireAdmin(permission?: Permission | "super"): Promise<{ admin: Admin; db: Awaited<ReturnType<typeof sessionDb>> }> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (permission && !(permission === "super" ? admin.isSuper : admin.can(permission))) redirect("/admin?denied=1");
  return { admin, db: await sessionDb() };
}

export class ActionError extends Error {}

/** For server actions: throws a readable error instead of redirecting. */
export async function authorise(...anyOf: (Permission | "super")[]) {
  const admin = await getAdmin();
  if (!admin) throw new ActionError("Your session has ended. Please sign in again.");
  if (anyOf.length && !anyOf.some((p) => (p === "super" ? admin.isSuper : admin.can(p)))) throw new ActionError("You do not have permission to do this.");
  return { admin, db: await sessionDb() };
}
