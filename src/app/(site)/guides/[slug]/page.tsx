import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { JsonLd } from "@/components/site/json-ld";
import { ProductGrid } from "@/components/site/product-card";
import { HelpSection } from "@/components/site/questions";
import { RichText } from "@/components/ui/rich-text";
import { guideBySlug, GUIDES } from "@/content/guides";
import { getCatalogue } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { formatDate, formatPrice } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  return g ? pageMeta({ title: g.seoTitle, description: g.description, path: `/guides/${g.slug}` }) : {};
}

export default async function GuidePage({ params }: Props) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const { products } = await getCatalogue({ category: g.category, sort: "recommended" });
  const others = GUIDES.filter((x) => x.slug !== g.slug).sort((a, b) => Number(b.category === g.category) - Number(a.category === g.category)).slice(0, 3);
  return (
    <>
      <Breadcrumbs trail={[{ name: "Buying Guides", href: "/guides" }, { name: g.title, href: `/guides/${g.slug}` }]} />
      <article className="wrap pt-8 pb-16">
        <h1 className="h-page max-w-4xl">{g.title}</h1>
        <div className="redline mt-4" aria-hidden="true" />
        <p className="mt-4 text-sm">By Elite Automotive Concepts. Updated <time dateTime={g.updated}>{formatDate(g.updated)}</time></p>
        <p className="mt-6 max-w-3xl text-xl leading-relaxed text-white">{g.answer}</p>
        {g.prices && products.length > 0 && (
          <table className="mt-10 w-full max-w-3xl text-left">
            <caption className="pb-4 text-left font-heading text-2xl font-bold text-white">Our current prices</caption>
            <thead><tr className="border-b border-carbon text-sm"><th scope="col" className="py-2 pr-4 font-medium">Product</th><th scope="col" className="py-2 text-right font-medium">Price</th></tr></thead>
            <tbody className="divide-y divide-carbon">{products.map((p) => { const price = p.display_sale_price ?? p.display_price; return (
              <tr key={p.id}><td className="py-3 pr-4"><Link href={`/products/${p.slug}`} className="text-white underline underline-offset-4 hover:text-electric">{p.name}</Link></td><td className="py-3 text-right whitespace-nowrap text-white">{price === null ? "Ask us" : `${p.price_is_from ? "From " : ""}${formatPrice(Number(price))}`}</td></tr>); })}</tbody>
          </table>
        )}
        <RichText text={g.body} className="mt-10 max-w-3xl text-lg" />
        {g.sources && <div className="mt-10 max-w-3xl border-t border-carbon pt-6"><p className="font-semibold text-white">Official sources</p><ul className="mt-2 space-y-2">{g.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-electric underline underline-offset-4">{s.name}</a></li>)}</ul></div>}
        <div className="mt-10 flex flex-wrap items-center gap-4"><p>Not sure what suits your car?</p><ContactButton /></div>
      </article>
      <HelpSection id="faq" title="Common Questions" faqs={g.faqs} guides={others.map((o) => o.slug)} />
      {products.length > 0 && <section aria-labelledby="products" className="border-t border-carbon bg-graphite/50"><div className="wrap py-14"><h2 id="products" className="h-section mb-8">See the Products.</h2><ProductGrid products={products.slice(0, 4)} /></div></section>}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, datePublished: g.published, dateModified: g.updated, inLanguage: "en-IN", image: `${SITE_URL}/brand/share.jpg`, mainEntityOfPage: `${SITE_URL}/guides/${g.slug}`, author: { "@id": `${SITE_URL}/#business` }, publisher: { "@id": `${SITE_URL}/#business` } }} />
    </>
  );
}
