import type { Metadata } from "next";
import { AuthForm } from "@/components/admin/auth-form";
import { redeemOneTimeLink } from "@/lib/actions/account";

export const metadata: Metadata = { title: "Choose a password", referrer: "no-referrer" };
export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (<><h1 className="mb-2 font-heading text-3xl font-bold">Welcome</h1><p className="mb-6 leading-relaxed">Press the button to confirm it is you, then choose your password.</p><AuthForm action={redeemOneTimeLink} submit="Continue"><input type="hidden" name="token" value={token} /></AuthForm></>);
}
