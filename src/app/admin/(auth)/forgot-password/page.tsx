import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/admin/auth-form";
import { requestPasswordReset } from "@/lib/actions/account";

export const metadata: Metadata = { title: "Forgot password" };
export default function ForgotPage() {
  return (
    <>
      <h1 className="mb-2 font-heading text-3xl font-bold">Reset your password</h1>
      <p className="mb-6 text-sm leading-relaxed">Enter your admin email and we will send you a reset link. Open it in this same browser.</p>
      <AuthForm action={requestPasswordReset} submit="Send Reset Link"><div><label htmlFor="email" className="label">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="field" /></div></AuthForm>
      <p className="mt-5 text-center text-sm"><Link href="/admin/login" className="inline-block py-2 text-electric underline underline-offset-4">Back to sign in</Link></p>
    </>
  );
}
