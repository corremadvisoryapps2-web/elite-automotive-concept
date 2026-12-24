"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, authorise, getAdmin } from "../auth";
import { SITE_URL } from "../env";
import { clientIp, hash, rateLimit } from "../request";
import { sessionDb } from "../supabase/server";
import { serviceDb } from "../supabase/service";
import type { ActionState } from "../types";
import { check, flag, run, uuid } from "./helpers";

const password = z.string().min(10, "Use at least 10 characters.").max(72, "Use at most 72 characters.")
  .refine((p) => /[A-Za-z]/.test(p) && /\d/.test(p), "Use both letters and numbers.");
const email = z.email("Enter a valid email address.").trim().toLowerCase().max(254);

async function writeLog(admin: { id: string; email: string }, action: string, summary: string, entityId = "") {
  await serviceDb().from("admin_activity_logs").insert({ admin_id: admin.id, admin_email: admin.email, action, entity: "admin user", entity_id: entityId, summary });
}

export async function login(_: ActionState, form: FormData) {
  const result = await run(async () => {
    const v = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) }).parse(Object.fromEntries(form));
    const ip = hash(await clientIp());
    const key = `login:${ip}:${hash(v.email)}`;
    const allowed = (await rateLimit(key, 5, 900)) && (await rateLimit(`login:${ip}`, 30, 900));
    if (!allowed) throw new ActionError("Too many attempts. Please wait 15 minutes and try again.");
    const db = await sessionDb();
    const { data, error } = await db.auth.signInWithPassword(v);
    if (error || !data.user) throw new ActionError("The email or password is not correct.");
    const { data: profile } = await serviceDb().from("admin_profiles").update({ last_login_at: new Date().toISOString() }).eq("id", data.user.id).eq("is_active", true).select("id, email").maybeSingle();
    if (!profile) {
      await db.auth.signOut();
      throw new ActionError("The email or password is not correct.");
    }
    await serviceDb().from("rate_limits").delete().eq("key", key);                          // only failed attempts count
    await writeLog(profile, "signed in", profile.email, profile.id);
    return { message: "" };
  });
  if (result.ok) redirect("/admin");
  return result;
}

export async function logout() {
  await (await sessionDb()).auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function requestPasswordReset(_: ActionState, form: FormData) {
  return run(async () => {
    const to = email.parse(form.get("email"));
    const ip = hash(await clientIp());
    if (!(await rateLimit(`reset:${ip}`, 5, 3600))) throw new ActionError("Too many requests. Please try again in an hour.");
    const { data: known } = await serviceDb().from("admin_profiles").select("id").eq("email", to).eq("is_active", true).maybeSingle();
    if (known) {
      const { error } = await (await sessionDb()).auth.resetPasswordForEmail(to, { redirectTo: `${SITE_URL}/admin/auth/callback` });
      if (error) console.error("password reset email failed:", error.message);
    }
    // Same answer either way, so nobody can test which emails are administrators.
    return { message: "If this email belongs to an administrator, a reset link is on its way. If nothing arrives in a few minutes, ask your Super Admin for a reset link." };
  });
}

/** Uses a one-time invitation or reset link. Runs on a button press so link previews cannot use it up. */
export async function redeemOneTimeLink(_: ActionState, form: FormData) {
  const result = await run(async () => {
    if (!(await rateLimit(`otp:${hash(await clientIp())}`, 10, 900))) throw new ActionError("Too many attempts. Please wait 15 minutes.");
    const token_hash = z.string().min(10).max(200).parse(form.get("token"));
    const { error } = await (await sessionDb()).auth.verifyOtp({ type: "recovery", token_hash });
    if (error) throw new ActionError("This link has expired or was already used. Ask your Super Admin for a new one.");
    return { message: "" };
  });
  if (result.ok) redirect("/admin/set-password");
  return result;
}

export async function setPassword(_: ActionState, form: FormData) {
  const result = await run(async () => {
    const admin = await getAdmin();
    if (!admin) throw new ActionError("Your session has ended. Open your link again.");
    const next = password.parse(form.get("password"));
    if (next !== form.get("confirm")) throw new ActionError("The two passwords do not match.");
    const db = await sessionDb();
    const { error } = await db.auth.updateUser({ password: next });
    if (error) throw new ActionError(error.code === "same_password" ? "Choose a password you have not used before." : "The password could not be changed. Open your link again.");
    await db.auth.signOut({ scope: "others" });
    await writeLog(admin, "changed password", admin.email, admin.id);
    return { message: "" };
  });
  if (result.ok) redirect("/admin?password=1");
  return result;
}

// ───────── Managing other administrators (Super Admin only) ─────────
async function oneTimeLink(to: string): Promise<string> {
  const { data, error } = await serviceDb().auth.admin.generateLink({ type: "recovery", email: to });
  if (error || !data.properties) throw new ActionError("The link could not be created. Please try again.");
  return `${SITE_URL}/admin/auth/confirm?token=${data.properties.hashed_token}`;
}

export async function saveAdminUser(_: ActionState, form: FormData): Promise<NonNullable<ActionState<{ link?: string }>>> {
  return run<{ link?: string }>(async () => {
    const { admin } = await authorise("super");
    const v = z.object({ id: z.union([z.literal(""), uuid]), email: email.optional(), full_name: z.string().trim().max(120), role_id: z.enum(["super_admin", "catalogue_manager"]) }).parse(Object.fromEntries(form));
    const permissions = z.array(z.string().max(30)).max(20).parse(form.getAll("permissions"));
    const db = serviceDb();
    let id = v.id, link: string | undefined;
    if (!id) {
      if (!v.email) throw new ActionError("Enter an email address.");
      const { data, error } = await db.auth.admin.createUser({ email: v.email, email_confirm: true });
      if (error) throw new ActionError(error.code === "email_exists" ? "A login with this email already exists." : "The user could not be created.");
      id = data.user.id;
      const { error: e2 } = await db.from("admin_profiles").insert({ id, email: v.email, full_name: v.full_name, role_id: v.role_id });
      if (e2) { await db.auth.admin.deleteUser(id); throw new ActionError("The user could not be created."); }
      link = await oneTimeLink(v.email);
    } else {
      const is_active = flag(form, "is_active");
      if (id === admin.id && (!is_active || v.role_id !== "super_admin")) throw new ActionError("You cannot remove your own Super Admin access.");
      check(await db.from("admin_profiles").update({ full_name: v.full_name, role_id: v.role_id, is_active }).eq("id", id));
      // Lock the login itself as well, which also stops existing sessions from renewing.
      await db.auth.admin.updateUserById(id, { ban_duration: is_active ? "none" : "876000h" });
    }
    check(await db.from("admin_permissions").delete().eq("admin_id", id));
    if (v.role_id === "catalogue_manager" && permissions.length) check(await db.from("admin_permissions").insert(permissions.map((permission_id) => ({ admin_id: id, permission_id }))));
    await writeLog(admin, v.id ? "updated" : "created", v.full_name || v.email || id, id);
    revalidatePath("/admin/users");
    return { message: v.id ? "User saved." : "User created. Send them this one-time link so they can choose a password.", data: { link } };
  });
}

export async function createResetLink(userId: string) {
  return run<{ link?: string }>(async () => {
    const { admin } = await authorise("super");
    const { data: target } = check(await serviceDb().from("admin_profiles").select("email, is_active").eq("id", uuid.parse(userId)).single());
    if (!target!.is_active) throw new ActionError("Reactivate this user first.");
    const link = await oneTimeLink(target!.email);
    await writeLog(admin, "created reset link", target!.email, userId);
    return { message: "Send this one-time link privately. It works once and expires in one hour.", data: { link } };
  });
}
