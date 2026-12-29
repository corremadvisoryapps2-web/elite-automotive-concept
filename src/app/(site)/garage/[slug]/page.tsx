import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Compare } from "@/components/home/compare";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { ProductGrid } from "@/components/site/product-card";
import { VideoPlayer } from "@/components/site/video";
import { MediaImage } from "@/components/ui/media-image";
import { RichText } from "@/components/ui/rich-text";
import { getBuilds, getCardsById, getVehicleOptions } from "@/lib/data";
import { planQuery } from "@/lib/planner";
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
  const b = await load((await params).slug), [products, vehicles] = await Promise.all([b.product_ids.length ? getCardsById(b.product_ids) : [], getVehicleOptions()]);
  const message = `Hello Elite Automotive Concepts, I like this build: ${b.title} (${b.car}).\n${SITE_URL}/garage/${b.slug}\n\nMy car (brand, model, variant, year): \n\nPlease tell me what is possible for my car and send a quotation.`;
  // "Build a Similar Car" opens the planner with the same car and parts, when the car is in our list.
  const same = (a: string, x: string) => a.trim().toLowerCase() === x.trim().toLowerCase(), make = vehicles.find((v) => same(v.name, b.brand)), model = make?.models.find((m) => same(m.name, b.model));
  const plan = `/build-your-car?${make && model ? planQuery({ car: { brand: make.slug, brandName: make.name, model: model.slug, modelName: model.name, year: b.year, variant: b.variant }, colour: "white", parts: products.map((p) => p.id) }) : ""}`.replace(/\?$/, "");
  const facts = ([["Car", b.brand ? `${b.brand} ${b.model}` : b.car], ["Variant", b.variant], ["Year", b.year], ["Parts fitted", products.length || ""], ["Cost", b.cost], ["Owner", b.owner_name]] as const).filter(([, v]) => v);
  return (
    <>
      <Breadcrumbs wide trail={[{ name: "The Elite Garage", href: "/garage" }, { name: b.title, href: `/garage/${b.slug}` }]} />
      <h1 className="mx-auto max-w-[100rem] px-5 pt-8 pb-8 font-heading text-[clamp(3.6rem,15vw,10rem)] leading-[0.84] font-bold uppercase sm:px-8 lg:text-[min(10vw,20svh)]">{b.title}</h1>
      {b.before ? <Compare before={b.before} after={b.after} /> : <MediaImage media={b.after} priority alt={b.after.alt || b.car} sizes="100vw" className="max-h-[85svh] w-full bg-graphite object-cover" />}
      <dl className="mx-auto grid max-w-[100rem] grid-cols-2 gap-x-6 gap-y-6 border-b border-carbon px-5 py-8 sm:flex sm:flex-wrap sm:gap-x-16 sm:px-8">{facts.map(([k, v]) => <div key={k}><dt className="text-sm">{k}</dt><dd className="mt-1 font-heading text-2xl leading-tight font-semibold text-white">{v}</dd></div>)}</dl>
      <div className="mx-auto grid max-w-[100rem] gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.5fr_1fr] lg:gap-24 lg:py-24">
        <div className="min-w-0 space-y-14">{b.details && <section><h2 className="h-section mb-5">What Changed.</h2><RichText text={b.details} /></section>}{b.video && <VideoPlayer media={b.video} title={b.video.title || b.title} />}
          {(b.installation || b.installVideo) && <section><h2 className="h-section mb-5">How It Was Fitted.</h2>{b.installation && <RichText text={b.installation} />}{b.installVideo && <div className="mt-8"><VideoPlayer media={b.installVideo} title={b.installVideo.title || `Fitting the parts on the ${b.car}`} /></div>}</section>}</div>
        <aside className="space-y-10 lg:sticky lg:top-28 lg:self-start">{b.testimonial && <figure><blockquote className="font-heading text-3xl leading-tight font-semibold text-white">“{b.testimonial}”</blockquote>{b.owner_name && <figcaption className="mt-3">{b.owner_name}</figcaption>}</figure>}
          <div className="grid gap-3"><Link href={plan} className="btn btn-primary min-h-14 text-lg">Build a Similar Car</Link><ContactButton ask={{ title: "Enquire about this build", intro: "Tell us your car, and we will tell you what is possible.", message }} className="btn btn-enquire min-h-14 text-lg">Enquire About This Build</ContactButton><p className="mt-1 text-sm leading-relaxed">Each car is different. We confirm the fit, the price and the road-use rules for yours before you order.</p></div></aside>
      </div>
      {products.length > 0 && <section aria-labelledby="parts" className="border-t border-carbon"><div className="mx-auto max-w-[100rem] px-5 py-14 sm:px-8 lg:py-20"><h2 id="parts" className="h-section mb-8">Parts on This Car.</h2><ProductGrid products={products} /></div></section>}
    </>
  );
}
