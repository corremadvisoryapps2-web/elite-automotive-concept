import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { GUIDES } from "@/content/guides";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Car Accessories Buying Guides", path: "/guides", description: "Simple buying guides for car accessories in India: valvetronic exhausts, prices, exhaust rules, splitters, diffusers, carbon fibre and checking the fit." });

export default function GuidesPage() {
  return (
    <>
      <Breadcrumbs trail={[{ name: "Buying Guides", href: "/guides" }]} />
      <PageIntro title="Buying Guides" text="Short, honest answers to help you choose the right part for your car." />
      <ul className="wrap grid pb-20 md:grid-cols-2 md:gap-x-12">
        {GUIDES.map((g) => (
          <li key={g.slug} className="border-t border-carbon"><Link href={`/guides/${g.slug}`} className="group block py-8"><h2 className="font-heading text-3xl leading-none font-bold text-white group-hover:text-electric">{g.title}</h2><p className="mt-3 max-w-prose leading-relaxed">{g.description}</p></Link></li>
        ))}
      </ul>
    </>
  );
}
