import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactProvider } from "@/components/site/contact";
import { ProductDetailView } from "@/components/site/product-detail";
import { requireAdmin } from "@/lib/auth";
import { getSettings, loadProduct } from "@/lib/data";
import { SITE_URL } from "@/lib/env";

export const metadata: Metadata = { title: "Preview" };
export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const { db } = await requireAdmin("products");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [product, settings] = await Promise.all([loadProduct(db, "id", id), getSettings()]);
  if (!product) notFound();
  const { data: category } = await db.from("categories").select("name, slug").eq("id", product.category_id ?? "00000000-0000-0000-0000-000000000000").maybeSingle();
  return (
    <>
      <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 border-limited p-4"><p className="text-white">Preview. {product.status === "published" ? "This product is live." : "Customers cannot see this product yet."}</p><Link href={`/admin/products/${id}`} className="btn btn-primary">Back to Editing</Link></div>
      <ContactProvider siteUrl={SITE_URL} info={{ whatsapp: "", instagram: "", phone: "" }}><ProductDetailView preview product={product} categoryName={category?.name ?? ""} category={category?.slug} settings={settings} reviews={{ reviews: [], counts: [0, 0, 0, 0, 0] }} /></ContactProvider>
    </>
  );
}
