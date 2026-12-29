import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHead } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Missing information" };
/** What a buyer looks for, and how to tell that it is not filled in yet. Nothing is guessed on the website. */
const CHECKS = {
  price: "Price", fit: "Cars it fits", material: "Material", dimensions: "Dimensions", box: "In the box", fitting: "Fitting estimate", warranty: "Warranty", origin: "Country of origin", photos: "More than one photo", video: "Installation video", road: "Road-use status",
} as const;
type Key = keyof typeof CHECKS;

export default async function MissingPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { db } = await requireAdmin("products"), q = await searchParams, show = q.show && q.show in CHECKS ? (q.show as Key) : null;
  const { data, error } = await db.from("products").select("id, name, price, is_universal, material, dimensions, package_contents, fitting_price, installation_cost, warranty_info, country_of_origin, road_use_status, categories(name), product_compatibility(id), product_media(role)").eq("status", "published").order("name").limit(1000);
  if (error) throw new Error(error.message);
  const rows = data.map((p) => {
    const gaps: Record<Key, boolean> = {
      price: p.price === null, fit: !p.is_universal && !p.product_compatibility.length, material: !p.material, dimensions: !p.dimensions, box: !p.package_contents, fitting: p.fitting_price === null && !p.installation_cost, warranty: !p.warranty_info,
      origin: !p.country_of_origin, photos: p.product_media.filter((m) => m.role === "photo").length < 2, video: !p.product_media.some((m) => m.role === "installation_video"), road: !p.road_use_status,
    };
    return { id: p.id, name: p.name, category: p.categories?.name ?? "", gaps: (Object.keys(CHECKS) as Key[]).filter((k) => gaps[k]) };
  }).filter((r) => r.gaps.length).sort((a, b) => b.gaps.length - a.gaps.length);
  const list = show ? rows.filter((r) => r.gaps.includes(show)) : rows, n = (k: Key) => rows.filter((r) => r.gaps.includes(k)).length;
  return (
    <>
      <PageHead title="Missing information" text={`${rows.length} of ${data.length} published products. The website never guesses: it leaves an empty point out, or asks the customer to contact you. Start with price, cars and material.`}><Link href="/admin/products/prices" className="btn btn-primary">Fill In Prices</Link><Link href="/admin/products" className="btn btn-outline">Back to Products</Link></PageHead>
      <nav aria-label="Missing" className="mb-6 flex flex-wrap gap-1.5"><Link href="/admin/products/missing" aria-current={!show ? "true" : undefined} className={`btn ${!show ? "btn-primary" : "btn-outline"}`}>Everything</Link>{(Object.keys(CHECKS) as Key[]).filter((k) => n(k)).map((k) => <Link key={k} href={`/admin/products/missing?show=${k}`} aria-current={show === k ? "true" : undefined} className={`btn ${show === k ? "btn-primary" : "btn-outline"}`}>{CHECKS[k]} ({n(k)})</Link>)}</nav>
      {!list.length ? <Empty>Nothing is missing here.</Empty> : <ul className="card divide-y divide-carbon">{list.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3"><span className="min-w-0 flex-1 basis-60"><Link href={`/admin/products/${r.id}`} className="font-medium text-white hover:text-electric">{r.name}</Link><span className="block text-sm">{r.category}</span></span><span className="flex-1 basis-60 text-sm">{r.gaps.map((k) => CHECKS[k]).join(", ")}</span></li>)}</ul>}
    </>
  );
}
