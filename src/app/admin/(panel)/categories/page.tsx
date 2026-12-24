import type { Metadata } from "next";
import { CategoryManager } from "@/components/admin/lists";
import { PageHead } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Categories" };
export default async function CategoriesPage() {
  const { admin, db } = await requireAdmin("categories");
  const { data, error } = await db.from("categories").select("*, media(*), products(count)").order("sort_order").order("name");
  if (error) throw new Error(error.message);
  const own = (id: string) => data.filter((c) => c.id === id || c.parent_id === id).reduce((n, c) => n + (c.products[0]?.count ?? 0), 0);   // includes subcategories
  return (<><PageHead title="Categories" text="Subcategories without products stay out of the way on the website until you add one." /><CategoryManager canUpload={admin.can("media")} categories={data.map((c) => ({ ...c, products: own(c.id) }))} /></>);
}
