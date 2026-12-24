import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/auth-form";
import { login } from "@/lib/actions/account";
import { getAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  if (await getAdmin()) redirect("/admin");
  const { link } = await searchParams;
  return (
    <>
      <h1 className="mb-6 font-heading text-3xl font-bold">Admin sign in</h1>
      {link && <p role="alert" className="mb-4 text-sm text-danger-text">This reset link has expired or was already used. Request a new one below.</p>}
      <AuthForm action={login} submit="Sign In">
        <div><label htmlFor="email" className="label">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="field" /></div>
        <div><label htmlFor="password" className="label">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>
      </AuthForm>
      <p className="mt-5 text-center text-sm"><Link href="/admin/forgot-password" className="inline-block py-2 text-electric underline underline-offset-4">Forgot password?</Link></p>
    </>
  );
}
