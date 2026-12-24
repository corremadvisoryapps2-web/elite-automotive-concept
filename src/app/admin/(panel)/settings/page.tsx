import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/content-forms";
import { PageHead } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import type { Settings } from "@/lib/types";

export const metadata: Metadata = { title: "Settings" };
export default async function SettingsPage() {
  const { admin, db } = await requireAdmin("settings");
  const { data, error } = await db.from("site_settings").select("*, logo:media(*)").eq("id", 1).single();
  if (error) throw new Error(error.message);
  return (<><PageHead title="Website Settings" /><SettingsForm settings={data as unknown as Settings} canUpload={admin.can("media")} /></>);
}
