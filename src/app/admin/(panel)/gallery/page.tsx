import type { Metadata } from "next";
import { GalleryManager } from "@/components/admin/lists";
import { PageHead } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Gallery" };
export default async function GalleryAdmin() {
  const { admin, db } = await requireAdmin("gallery");
  const [items, cats] = await Promise.all([
    db.from("gallery_items").select("*, media:media!gallery_items_media_id_fkey(*), before:media!gallery_items_before_media_id_fkey(*)").order("sort_order").order("created_at", { ascending: false }),
    db.from("gallery_categories").select("id, name").order("sort_order"),
  ]);
  if (items.error || cats.error) throw new Error("gallery");
  return (<><PageHead title="Gallery" text="Photos, videos and before-and-after pairs. On the homepage: the first pair with a “before” photo fills Before and After, “Customer Vehicles” photos fill Built by Enthusiasts, “Exhaust Sound” clips get the sound player, and other videos appear beside it." /><GalleryManager items={items.data} categories={cats.data} canUpload={admin.can("media")} /></>);
}
