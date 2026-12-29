import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Compare } from "@/components/home/compare";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { ProductGrid } from "@/components/site/product-card";
import { VideoPlayer } from "@/components/site/video";
import { MediaImage } from "@/components/ui/media-image";
import { RichText } from "@/components/ui/rich-text";
import { getBuilds, getCardsById } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { plainText, truncate } from "@/lib/format";
import { imageUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = () => [];
async function load(slug: string) {
  const build = (await getBuilds()).find((b) => b.slug === slug);
  if (!build) notFound();
  return build;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await load((await params).slug);
  return pageMeta({ title: `${b.title}: ${b.car}`, path: `/garage/${b.slug}`, description: truncate(plainText(b.details) || `A real customer's ${b.car} with parts from Elite Automotive Concepts.`, 155), image: { url: imageUrl(b.after, 960), alt: b.car } });
}
export default async function BuildPage({ params }: Props) {
  const b = await load((await params).slug), products = b.product_ids.length ? await getCardsById(b.product_ids) : [];
  const message = `Hello Elite Automotive Concepts, I like this build: ${b.title} (${b.car}).\n${SITE_URL}/garage/${b.slug}\n\nMy car (brand, model, variant, year): \n\nPlease tell me what is possible for my car and send a quotation.`;
  return (
    <>
      <Breadcrumbs trail={[{ name: "The Elite Garage", href: "/garage" }, { name: b.title, href: `/garage/${b.slug}` }]} />
      <div className="wrap py-8 lg:py-12"><h1 className="h-page">{b.title}</h1><p className="mt-4 text-lg">{b.car}{b.owner_name && `, owned by ${b.owner_name}`}</p></div>
      {b.before ? <Compare before={b.before} after={b.after} /> : <div className="wrap"><MediaImage media={b.after} priority alt={b.after.alt || b.car} sizes="100vw" className="max-h-[80svh] w-full bg-graphite object-cover" /></div>}
      <div className="wrap grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div className="min-w-0">{b.details && <><h2 className="h-section mb-5">What Changed.</h2><RichText text={b.details} /></>}{b.video && <div className="mt-10"><VideoPlayer media={b.video} title={b.video.title || b.title} /></div>}</div>
        <div className="space-y-8">{b.testimonial && <figure className="border-l-2 border-electric pl-6"><blockquote className="text-xl leading-relaxed text-white">“{b.testimonial}”</blockquote>{b.owner_name && <figcaption className="mt-3 text-sm">{b.owner_name}</figcaption>}</figure>}
          <ContactButton ask={{ title: "Build one like this", intro: "Tell us your car, and we will tell you what is possible.", message }} className="btn btn-primary min-h-14 w-full text-lg">Build One Like This</ContactButton></div>
      </div>
      {products.length > 0 && <section aria-labelledby="parts" className="border-t border-carbon"><div className="wrap py-14"><h2 id="parts" className="h-section mb-8">Parts on This Car.</h2><ProductGrid products={products} /></div></section>}
    </>
  );
}
