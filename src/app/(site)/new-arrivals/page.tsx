import type { Metadata } from "next";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { CatalogueView, type SearchParams } from "@/components/site/catalogue-view";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  return pageMeta({ title: "New Arrivals", path: "/new-arrivals", noindex: Object.keys(await searchParams).length > 0, description: "See the newest imported car accessories and performance-oriented upgrades at Elite Automotive Concepts." });
}
export default function NewArrivalsPage({ searchParams }: { searchParams: SearchParams }) {
  return (<><Breadcrumbs trail={[{ name: "New Arrivals", href: "/new-arrivals" }]} /><PageIntro title="New Arrivals" text="The latest additions to our range." /><CatalogueView path="/new-arrivals" searchParams={searchParams} onlyNew /></>);
}
