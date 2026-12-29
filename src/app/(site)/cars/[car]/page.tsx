import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { ProductGrid } from "@/components/site/product-card";
import { HelpSection } from "@/components/site/questions";
import { AREAS, CAR_INTRO } from "@/content/cars";
import type { Question } from "@/content/guides";
import { getCarPages, getCarProducts, getCatalogue } from "@/lib/data";
import { imageUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ car: string }> };
export const revalidate = 3600;
export const generateStaticParams = () => [];

async function load(slug: string) {
  const car = (await getCarPages()).find((c) => c.slug === slug);
  if (!car) notFound();
  return { car, products: await getCarProducts(car.ids) };
}
const kindsOf = (products: { categoryName: string }[]) => [...new Set(products.map((p) => p.categoryName.toLowerCase()))];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { car, products } = await load((await params).car), cover = products.find((p) => p.cover?.kind === "image")?.cover;
  return pageMeta({ title: `${car.name} Modification Guide`, path: `/cars/${car.slug}`, description: `How to modify the ${car.name}, area by area, with ${products.length} parts: ${kindsOf(products).slice(0, 3).join(", ")} and more. Fit checked before you order.`, image: cover ? { url: imageUrl(cover, 960), alt: cover.alt || car.name } : null });
}

export default async function CarPage({ params }: Props) {
  const { car, products } = await load((await params).car);
  const universal = (await getCatalogue({ fit: "universal", sort: "popular" })).products.filter((p) => !car.ids.includes(p.id)).slice(0, 4);
  const kinds = kindsOf(products), listed = AREAS.flatMap((a) => a.categories);
  const areas = [...AREAS.map((a) => ({ ...a, products: products.filter((p) => a.categories.includes(p.categoryName)) })), { title: "More Parts", text: "", products: products.filter((p) => !listed.includes(p.categoryName)) }].filter((a) => a.products.length);
  const faqs: Question[] = [
    [`Which accessories do you have for the ${car.name}?`, `We list ${products.length} parts for the ${car.name}. They cover ${kinds.length > 1 ? `${kinds.slice(0, -1).join(", ")} and ${kinds.at(-1)}` : kinds[0]}.`],
    [`Will universal parts fit the ${car.name}?`, "Many can, but the fit depends on the part and your variant. Send our team a photo and the measurements, and we will check before you order."],
    [`Do you deliver ${car.name} parts across India?`, "Yes, we deliver across India, subject to delivery service at your PIN code. Delivery usually takes 7 to 15 days after your order is confirmed."],
  ];
  return (
    <>
      <Breadcrumbs trail={[{ name: "Shop by Car", href: "/cars" }, { name: car.name, href: `/cars/${car.slug}` }]} />
      <PageIntro title={`${car.name} Modification Guide`} text={CAR_INTRO[car.slug] ?? `Parts listed for the ${car.name}. Tell our team your variant and year, and we will confirm the fit before you order.`} />
      <div className="wrap flex flex-wrap gap-3 pb-10"><ContactButton>Ask About My {car.name.split(" ").at(-1)}</ContactButton><Link href={`/products?brand=${car.brandSlug}&model=${car.modelSlug}`} className="btn btn-outline">Filter These Parts</Link></div>
      <div className="wrap space-y-16 pb-20">{areas.map((a, i) => (
        <section key={a.title} aria-label={a.title}><h2 className="h-section">{a.title}.</h2>{a.text && <p className="mt-3 mb-8 max-w-xl leading-relaxed">{a.text}</p>}<ProductGrid products={a.products} priorityCount={i === 0 ? 2 : 0} /></section>))}
        <p className="border-t border-carbon pt-8">New to this? Read <Link href="/guides/how-to-plan-a-car-build" className="text-electric underline underline-offset-4">how to plan your first build</Link> and <Link href="/guides/car-modification-laws-in-india" className="text-electric underline underline-offset-4">the modification rules in India</Link>.</p>
      </div>
      {universal.length > 0 && <section aria-labelledby="universal" className="border-t border-carbon bg-graphite/50"><div className="wrap py-14"><h2 id="universal" className="h-section">Universal Parts.</h2><p className="mt-3 mb-8">Made to suit many cars. Confirm the fit with our team.</p><ProductGrid products={universal} /></div></section>}
      <HelpSection id="faq" title={`${car.name}: Common Questions`} faqs={faqs} guides={["how-to-check-car-parts-fit", "splitter-diffuser-spoiler-side-skirts-difference"]} />
    </>
  );
}
