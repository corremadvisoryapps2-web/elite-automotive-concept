import type { Metadata } from "next";
import { CollectionsManager } from "@/components/admin/collections";
import { PageHead } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import type { Collection } from "@/lib/data";

export const metadata: Metadata = { title: "Collections" };
export default async function CollectionsAdmin() {
  const { admin, db } = await requireAdmin("content");
  const [list, products] = await Promise.all([db.from("collections").select("*, media(*)").order("sort_order").order("name"), db.from("products").select("id, name").eq("status", "published").order("name")]);
  if (list.error) throw new Error(list.error.message);
  return (<><PageHead title="Collections" text="Hand-picked groups of products, each with its own photo, story and look."><a href="/collections" target="_blank" className="btn btn-outline">View Page</a></PageHead><CollectionsManager list={list.data as unknown as Collection[]} products={products.data ?? []} canUpload={admin.can("media")} /></>);
}
