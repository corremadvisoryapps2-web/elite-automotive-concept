import type { Metadata } from "next";
import { PageHead } from "@/components/admin/parts";
import { ProductEditor } from "@/components/admin/product-editor";
import { adminBrands, adminCategories } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Add product" };
export default async function NewProduct() {
  const { admin, db } = await requireAdmin("products");
  const [categories, brands, { data: sku }] = await Promise.all([adminCategories(db), adminBrands(db), db.rpc("next_sku")]);
  return (<><PageHead title="Add Product" /><ProductEditor categories={categories} brands={brands} canUpload={admin.can("media")} initial={{
    id: "", name: "", sku: sku ?? "", slug: "", category_id: "", short_description: "", description: "", material: "", colour: "", finish: "", dimensions: "", package_contents: "", installation_info: "", road_use_note: "", road_use_status: "", road_use_evidence: "", intended_use: "", noise_emission_info: "", certifications: "", authenticity_info: "", country_of_origin: "", warranty_info: "", shipping_info: "",
    stock_status: "in_stock", status: "draft", is_universal: false, cod_available: false, is_featured: false, is_new_arrival: false, price: "", sale_price: "", show_price: false, price_is_from: false, installation_cost: "", fitting_price: "", seo_title: "", seo_description: "", specifications: [], compatibility: [], media: [] }} /></>);
}
