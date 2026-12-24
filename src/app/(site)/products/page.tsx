import type { Metadata } from "next";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { CatalogueView, type SearchParams } from "@/components/site/catalogue-view";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  // Filtered versions of this page are not separate pages as far as search engines are concerned.
  const filtered = Object.keys(await searchParams).length > 0;
  return pageMeta({ title: "All Products", path: "/products", noindex: filtered, description: "Browse imported car accessories in India: bumpers, body kits, exhausts, valve kits, steering wheels, spoilers, splitters, air filters and more." });
}
export default function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  return (<><Breadcrumbs trail={[{ name: "All Products", href: "/products" }]} /><PageIntro title="All Products" text="Search by product, car or SKU, or narrow the range with the filters." /><CatalogueView path="/products" searchParams={searchParams} /></>);
}
