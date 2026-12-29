import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/admin/parts";
import { PriceSheet } from "@/components/admin/price-sheet";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Prices" };
export default async function PricesPage() {
  const { db } = await requireAdmin("products");
  const { data, error } = await db.from("products").select("id, name, sku, price, sale_price, show_price, price_is_from, installation_cost, fitting_price, categories(name)").eq("status", "published").order("name").limit(1000);
  if (error) throw new Error(error.message);
  const rows = data.map(({ categories, price, sale_price, fitting_price, ...p }) => ({ ...p, fitting_price: fitting_price === null ? "" : String(fitting_price), category: categories?.name ?? "", price: price === null ? "" : String(price), sale_price: sale_price === null ? "" : String(sale_price) })).sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  return (<><PageHead title="Prices" text="Type the prices, then press Save Prices once. Use “Starting price” when the final price depends on the car. “Fitting ₹” is your estimate for fitting and is used in Build Your Car. The discounted price must be a real reduction from a price you really charged."><Link href="/admin/products" className="btn btn-outline">Back to Products</Link></PageHead><PriceSheet rows={rows} /></>);
}
