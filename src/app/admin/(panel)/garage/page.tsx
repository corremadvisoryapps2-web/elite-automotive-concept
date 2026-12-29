import type { Metadata } from "next";
import { GarageManager, type AdminBuild } from "@/components/admin/garage";
import { PageHead } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "The Elite Garage" };
export default async function GarageAdmin() {
  const { admin, db } = await requireAdmin("content");
  const [builds, products] = await Promise.all([db.from("builds").select("*, before:media!builds_before_media_id_fkey(*), after:media!builds_after_media_id_fkey(*), video:media!builds_video_id_fkey(*), installVideo:media!builds_install_video_id_fkey(*)").order("created_at", { ascending: false }), db.from("products").select("id, name").eq("status", "published").order("name")]);
  if (builds.error) throw new Error(builds.error.message);
  return (<><PageHead title="The Elite Garage" text="Real customer cars with before and after photos. The newest car comes first."><a href="/garage" target="_blank" className="btn btn-outline">View Page</a></PageHead><GarageManager builds={builds.data as unknown as AdminBuild[]} products={products.data ?? []} canUpload={admin.can("media")} /></>);
}
