import { NextResponse, type NextRequest } from "next/server";
import { sessionDb } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/env";

/** Landing point for "forgot password" emails. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const { error } = await (await sessionDb()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${SITE_URL}/admin/set-password`);
  }
  return NextResponse.redirect(`${SITE_URL}/admin/login?link=expired`);
}
