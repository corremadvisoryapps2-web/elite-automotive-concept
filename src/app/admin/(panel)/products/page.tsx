import type { Metadata } from "next";
import { Plus } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Empty, PageHead, Pager } from "@/components/admin/parts";
import { ProductRow } from "@/components/admin/product-row";
import { adminCategories } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { pickCover } from "@/lib/data";
import type { Media } from "@/lib/types";

export const metadata: Metadata = { title: "Products" };
const SIZE = 25;
const SORTS = { newest: ["created_at", false], updated: ["updated_at", false], name: ["name", true], name_desc: ["name", false], sku: ["sku", true] } as const;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { admin, db } = await requireAdmin();
  if (!admin.can("products") && !admin.can("stock")) redirect("/admin?denied=1");
  const f = await searchParams;
  const page = Math.max(1, Math.trunc(Number(f.page)) || 1);
  const categories = await adminCategories(db);
  const [column, ascending] = SORTS[(f.sort ?? "newest") as keyof typeof SORTS] ?? SORTS.newest;
  let query = db.from("products").select("id, name, sku, status, stock_status, is_featured, is_new_arrival, is_universal, price, sale_price, show_price, categories(name), product_compatibility(id), product_media(is_cover, sort_order, role, media(*)), product_stats(views, clicks)", { count: "exact" }).order(column, { ascending }).order("id").range((page - 1) * SIZE, page * SIZE - 1);
  for (const w of (f.q ?? "").toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6)) query = query.like("search_doc", `%${w.replace(/[%_\\]/g, "\\$&")}%`);
  if (f.status === "draft" || f.status === "published" || f.status === "archived") query = query.eq("status", f.status);
  if (f.stock === "in_stock" || f.stock === "limited_stock" || f.stock === "out_of_stock") query = query.eq("stock_status", f.stock);
  if (f.fit === "universal") query = query.eq("is_universal", true);
  if (f.fit === "cars") query = query.eq("is_universal", false).not("product_compatibility", "is", null);
  if (f.fit === "none") query = query.eq("is_universal", false).is("product_compatibility", null);
  if (f.price === "yes") query = query.not("price", "is", null);
  if (f.price === "sale") query = query.not("sale_price", "is", null);
  if (f.price === "no") query = query.is("price", null);
  const cat = categories.flatMap((c) => [{ id: c.id, ids: [c.id, ...c.children.map((s) => s.id)] }, ...c.children.map((s) => ({ id: s.id, ids: [s.id] }))]).find((c) => c.id === f.category);
  if (cat) query = query.in("category_id", cat.ids);
  const { data, count, error } = await query;
  if (error) throw new Error(error.message);
  const select = (name: string, label: string, options: [string, string][]) => <select name={name} aria-label={label} defaultValue={f[name] ?? ""} className="field text-sm sm:!w-auto">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
  return (
    <>
      <PageHead title="Products" text={`${count ?? 0} ${count === 1 ? "product" : "products"}. Stock changes appear on the website straight away.`}>{admin.can("products") && <Link href="/admin/products/missing" className="btn btn-outline">Missing Information</Link>}{admin.can("products") && <Link href="/admin/products/prices" className="btn btn-outline">Fill In Prices</Link>}{admin.can("products") && <Link href="/admin/products/new" className="btn btn-primary"><Plus className="size-4" aria-hidden="true" />Add Product</Link>}</PageHead>
      <form key={JSON.stringify(f)} className="mb-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <input type="search" name="q" defaultValue={f.q} placeholder="Name, SKU or car" aria-label="Search products" className="field col-span-2 sm:!w-60" />
        {select("status", "Status", [["", "Any status"], ["published", "Published"], ["draft", "Draft"], ["archived", "Archived"]])}
        {select("stock", "Stock", [["", "Any stock"], ["in_stock", "In Stock"], ["limited_stock", "Limited Stock"], ["out_of_stock", "Out of Stock"]])}
        {select("fit", "Fit", [["", "Any fit"], ["universal", "Universal fit"], ["cars", "Chosen cars"], ["none", "Fit not chosen yet"]])}
        {select("price", "Price", [["", "Any price"], ["yes", "With a price"], ["sale", "With a discount"], ["no", "Without a price"]])}
        {select("category", "Category", [["", "All categories"], ...categories.flatMap((c): [string, string][] => [[c.id, c.name], ...c.children.map((s): [string, string] => [s.id, `– ${s.name}`])])])}
        {select("sort", "Sort by", [["newest", "Newest first"], ["updated", "Recently changed"], ["name", "Name A–Z"], ["name_desc", "Name Z–A"], ["sku", "SKU"]])}
        <button className="btn btn-outline">Apply</button><Link href="/admin/products" className="btn btn-quiet">Clear</Link>
      </form>
      {data.length === 0 ? <Empty>No products found. {admin.can("products") && <Link href="/admin/products/new" className="text-electric underline">Add a product</Link>}</Empty> : (
        <ul className="space-y-2">{data.map((p) => <ProductRow key={p.id} canEdit={admin.can("products")} product={{ ...p, category: p.categories?.name ?? "", cover: pickCover(p.product_media as unknown as { is_cover: boolean; sort_order: number; role: string; media: Media }[]), views: p.product_stats?.views ?? 0, clicks: p.product_stats?.clicks ?? 0 }} />)}</ul>
      )}
      <Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} href={(n) => `/admin/products?${new URLSearchParams({ ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) as Record<string, string>, page: String(n) })}`} />
    </>
  );
}
