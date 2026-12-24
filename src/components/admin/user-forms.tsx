"use client";
import { Copy, KeyRound, Plus } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { createResetLink, saveAdminUser } from "@/lib/actions/account";
import { EditButton } from "./lists";
import { ActionButton, ActionForm, Check, Text, useToast } from "./ui";

export type AdminUser = { id: string; email: string; full_name: string; role_id: string; is_active: boolean; last: string; permissions: string[] };
type Perm = { id: string; name: string; description: string; isDefault: boolean };

function UserForm({ user, perms, onDone }: { user?: AdminUser; perms: Perm[]; onDone: (link?: string) => void }) {
  const [role, setRole] = useState(user?.role_id ?? "catalogue_manager");
  return (
    <ActionForm action={saveAdminUser} submit={user ? "Save" : "Create User"} className="space-y-4" onDone={(r) => r.ok && onDone((r.data as { link?: string } | undefined)?.link)}>
      <input type="hidden" name="id" value={user?.id ?? ""} />
      <Text label="Name" name="full_name" defaultValue={user?.full_name} required maxLength={120} />
      {!user && <Text label="Email" name="email" type="email" required maxLength={254} />}
      <div><label className="label" htmlFor="u-role">Role</label><select id="u-role" name="role_id" className="field" value={role} onChange={(e) => setRole(e.target.value)}><option value="catalogue_manager">Catalogue Manager</option><option value="super_admin">Super Admin (full access)</option></select></div>
      {role === "catalogue_manager" && <fieldset><legend className="label">This person can manage</legend>{perms.map((p) => <Check key={p.id} name="permissions" value={p.id} label={p.name} hint={p.description} defaultChecked={user ? user.permissions.includes(p.id) : p.isDefault} />)}</fieldset>}
      {user && <Check name="is_active" label="Account active" hint="Untick to block this person from signing in." defaultChecked={user.is_active} />}
    </ActionForm>
  );
}
export function UserManager({ users, perms, me }: { users: AdminUser[]; perms: Perm[]; me: string }) {
  const [link, setLink] = useState("");
  const toast = useToast();
  return (
    <div className="space-y-4">
      <EditButton title="Add admin user" label={<><Plus className="size-4" aria-hidden="true" />Add Admin User</>} className="btn btn-primary">{(close) => <UserForm perms={perms} onDone={(l) => { close(); if (l) setLink(l); }} />}</EditButton>
      <ul className="space-y-2">{users.map((u) => (
        <li key={u.id} className="card flex flex-wrap items-center gap-3 p-4"><div className="min-w-48 flex-1"><p className="font-medium text-white">{u.full_name || u.email} {u.id === me && <span className="text-sm text-silver">(you)</span>} {!u.is_active && <span className="rounded bg-carbon px-2 py-0.5 text-xs text-limited">Deactivated</span>}</p><p className="text-sm break-all">{u.email}</p><p className="text-sm">{u.role_id === "super_admin" ? "Super Admin" : "Catalogue Manager"}. Last sign-in: {u.last}</p></div>
          <ActionButton disabled={!u.is_active} action={() => createResetLink(u.id)} onDone={(r) => r.ok && setLink((r.data as { link: string }).link)}><KeyRound className="size-4" aria-hidden="true" />Password Link</ActionButton><EditButton title={`Edit ${u.full_name || u.email}`}>{(close) => <UserForm user={u} perms={perms} onDone={close} />}</EditButton></li>))}</ul>
      <Modal open={!!link} onClose={() => setLink("")} title="One-time link"><p className="leading-relaxed">Send this link privately to this person only. It lets them choose a new password, works once and expires in one hour.</p><input readOnly aria-label="One-time link" className="field mt-4 text-sm" value={link} onFocus={(e) => e.target.select()} /><button type="button" className="btn btn-primary mt-3 w-full" onClick={() => navigator.clipboard.writeText(link).then(() => toast({ ok: true, message: "Link copied." }), () => toast({ ok: false, message: "Copying was blocked. Select the link and copy it yourself." }))}><Copy className="size-4" aria-hidden="true" />Copy Link</button></Modal>
    </div>
  );
}
