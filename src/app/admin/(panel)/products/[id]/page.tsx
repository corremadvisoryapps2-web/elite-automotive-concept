import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/admin/parts";
import { ProductEditor } from "@/components/admin/product-editor";
import { adminBrands, adminCategories, editorProduct } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit product" };
export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { admin, db } = await requireAdmin("products");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [product, categories, brands] = await Promise.all([editorProduct(db, id), adminCategories(db), adminBrands(db)]);
  if (!product) notFound();
  return (<><PageHead title="Edit Product">{product.status === "published" && <a href={`/products/${product.slug}`} target="_blank" className="btn btn-outline">View on Website</a>}</PageHead><ProductEditor key={id} initial={product} categories={categories} brands={brands} canUpload={admin.can("media")} /></>);
}
