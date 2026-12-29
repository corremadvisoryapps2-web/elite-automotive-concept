import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { GUIDES } from "@/content/guides";
import { getCarPages } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Car Accessories Buying Guides", path: "/guides", description: "Simple buying guides for car accessories in India: valvetronic exhausts, prices, modification laws, carbon fibre, checking the fit and planning a build." });

export default async function GuidesPage() {
  const cars = await getCarPages();
  return (
    <>
      <Breadcrumbs trail={[{ name: "Buying Guides", href: "/guides" }]} />
      <PageIntro title="Buying Guides" text="Short, honest answers to help you choose the right part for your car." />
      <ul className="wrap grid pb-20 md:grid-cols-2 md:gap-x-12">
        {GUIDES.map((g) => (
          <li key={g.slug} className="border-t border-carbon"><Link href={`/guides/${g.slug}`} className="group block py-8"><h2 className="font-heading text-3xl leading-none font-bold text-white group-hover:text-electric">{g.title}</h2><p className="mt-3 max-w-prose leading-relaxed">{g.description}</p></Link></li>
        ))}
      </ul>
      {cars.length > 0 && <section aria-labelledby="by-car" className="border-t border-carbon bg-graphite/50"><div className="wrap py-14"><h2 id="by-car" className="h-section">Modification Guides by Car.</h2><ul className="mt-8 grid gap-x-12 sm:grid-cols-2">{cars.map((c) => <li key={c.slug} className="border-t border-carbon"><Link href={`/cars/${c.slug}`} className="flex min-h-16 items-center justify-between gap-4 font-heading text-2xl font-bold text-white hover:text-electric">{c.name}<span className="font-sans text-sm font-normal text-silver">{c.ids.length} parts</span></Link></li>)}</ul></div></section>}
    </>
  );
}
