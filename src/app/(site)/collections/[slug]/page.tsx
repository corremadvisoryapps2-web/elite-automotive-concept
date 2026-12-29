import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { CollectionHero } from "@/components/site/collection-hero";
import { CollectionProducts, type Look } from "@/components/site/collection-products";
import { RoadUseNote } from "@/components/site/compliance";
import { ContactButton } from "@/components/site/contact";
import { BuildCard } from "@/components/site/garage";
import { MediaImage } from "@/components/ui/media-image";
import { VideoPlayer } from "@/components/site/video";
import { getBuilds, getCollectionProducts, getCollections, getExhaustClips } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { plainText, truncate } from "@/lib/format";
import { imageUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = () => [];
async function load(slug: string) {
  const all = await getCollections(), c = all.find((x) => x.slug === slug);
  if (!c) notFound();
  return { c, next: all[(all.indexOf(c) + 1) % all.length] };
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { c } = await load((await params).slug);
  return pageMeta({ title: `${c.name}: Car Accessories in India`, path: `/collections/${c.slug}`, description: truncate(plainText(`${c.tagline} ${c.story}`), 155), image: c.media ? { url: imageUrl(c.media, 960), alt: c.media.alt || c.name } : null });
}
/** Colours of the page. Light collections reuse the off-white palette. */
const SKIN: Record<Look, string> = { carbon: "bg-[#0c0f12]", performance: "", black: "bg-[#000] [--color-electric:#fff] [--color-electric-hi:#fff] [--color-graphite:#0e0e0e]", interior: "paper [--skin:#e6e0d6] !bg-(--skin) [--color-carbon:#c5bcae]! [--color-electric:#005a85]! [--color-graphite:#d8d0c3]!", european: "paper", garage: "" };

export default async function CollectionPage({ params }: Props) {
  const { c, next } = await load((await params).slug), look = c.look as Look;
  const [items, builds, clips] = await Promise.all([getCollectionProducts(c.product_ids), getBuilds(), look === "performance" ? getExhaustClips() : []]);
  const cars = builds.filter((b) => b.product_ids.some((id) => c.product_ids.includes(id))).slice(0, 3), clip = clips.find((x) => x.sound && x.media.kind === "video");
  const message = `Hello Elite Automotive Concepts, I am interested in ${c.name}.\n${SITE_URL}/collections/${c.slug}\n\nMy car (brand, model, variant, year): \n\nPlease tell me which parts suit my car.`;
  return (
    <div className={SKIN[look]}>
      <Breadcrumbs wide trail={[{ name: "Collections", href: "/collections" }, { name: c.name, href: `/collections/${c.slug}` }]} />
      <div className="pt-4"><CollectionHero collection={c} look={look} products={items.map((i) => i.card)} /></div>
      {clip && <section aria-labelledby="listen" className="mx-auto grid max-w-[100rem] gap-8 px-5 pt-14 sm:px-8 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-16 lg:pt-20"><VideoPlayer media={clip.media} title={clip.title} /><div><h2 id="listen" className="h-section">Listen First.</h2><p className="mt-4 mb-6 max-w-md leading-relaxed">A real recording of a car with an exhaust upgrade. It shows the character of the sound. It is not a noise test, and your car will sound different.</p><RoadUseNote /></div></section>}
      <CollectionProducts items={items} look={look} title={{ carbon: "Real Carbon.", performance: "The Hardware.", black: "In Black.", interior: "Inside.", european: "The Details.", garage: "Go All In." }[look]} />
      {c.note && <div className="mx-auto max-w-[100rem] px-5 pb-14 sm:px-8"><p className="max-w-2xl border-l-2 border-electric pl-4 leading-relaxed">{c.note} <Link href="/modification-disclaimer" className="text-electric underline underline-offset-4">Read the modification rules</Link></p></div>}
      {cars.length > 0 && <section aria-labelledby="cars" className="mx-auto max-w-[100rem] px-5 pb-16 sm:px-8"><h2 id="cars" className="h-section mb-8">On Real Cars.</h2><ul className="grid gap-8 lg:grid-cols-3">{cars.map((b) => <li key={b.id}><BuildCard build={b} heading="h3" /></li>)}</ul></section>}
      <section aria-labelledby="next" className="grid border-t border-carbon lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:py-24 lg:pl-[max(2rem,calc(50vw-48rem))]"><h2 id="next" className="h-section">See It in Your Build.</h2><p className="mt-4 max-w-md text-lg leading-relaxed">Choose your car and put these parts together. You see an estimate before you ask us anything.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/build-your-car" className="btn btn-primary min-h-14 px-8 text-base">Build Your Car</Link><ContactButton ask={{ title: "Ask about this collection", intro: "Tell us your car, and we will tell you which parts suit it.", message }} className="btn btn-enquire min-h-14 px-8 text-base">Enquire</ContactButton></div></div>
        {next && next.id !== c.id && <Link href={`/collections/${next.slug}`} className="group relative isolate flex min-h-80 flex-col justify-end overflow-hidden bg-[#050505] p-5 sm:p-8 lg:min-h-[28rem]">{next.media && <MediaImage media={next.media} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 -z-10 size-full object-cover opacity-55 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-70" />}<span className="text-[#fff]">Next collection</span><span className="mt-1 flex items-end justify-between gap-4 font-heading text-4xl leading-[0.9] font-bold text-[#fff] uppercase lg:text-6xl">{next.name}<ArrowRight className="size-8 shrink-0 transition-transform group-hover:translate-x-2" aria-hidden="true" /></span></Link>}
      </section>
    </div>
  );
}
