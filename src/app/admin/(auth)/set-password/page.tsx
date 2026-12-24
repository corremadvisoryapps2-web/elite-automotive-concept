import type { Metadata } from "next";
import { AuthForm } from "@/components/admin/auth-form";
import { setPassword } from "@/lib/actions/account";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Set password" };
export default async function SetPasswordPage() {
  const { admin } = await requireAdmin();
  return (
    <>
      <h1 className="mb-6 font-heading text-3xl font-bold">Choose a new password</h1>
      <AuthForm action={setPassword} submit="Save Password">
        <input type="hidden" name="username" autoComplete="username" defaultValue={admin.email} />
        <div><label htmlFor="password" className="label">New password</label><input id="password" name="password" type="password" required minLength={10} maxLength={72} autoComplete="new-password" aria-describedby="rules" className="field" /><p id="rules" className="hint">At least 10 characters, with letters and numbers.</p></div>
        <div><label htmlFor="confirm" className="label">Repeat new password</label><input id="confirm" name="confirm" type="password" required autoComplete="new-password" className="field" /></div>
      </AuthForm>
    </>
  );
}
