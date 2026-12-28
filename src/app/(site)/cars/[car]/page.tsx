import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { ProductGrid } from "@/components/site/product-card";
import { HelpSection } from "@/components/site/questions";
import { CAR_INTRO } from "@/content/cars";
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
  return pageMeta({ title: `${car.name} Accessories in India`, path: `/cars/${car.slug}`, description: `${products.length} parts for the ${car.name}: ${kindsOf(products).slice(0, 5).join(", ")} and more. Fit checked before you order. Ships across India.`, image: cover ? { url: imageUrl(cover, 960), alt: cover.alt || car.name } : null });
}

export default async function CarPage({ params }: Props) {
  const { car, products } = await load((await params).car);
  const universal = (await getCatalogue({ fit: "universal", sort: "popular" })).products.filter((p) => !car.ids.includes(p.id)).slice(0, 4);
  const kinds = kindsOf(products);
  const faqs: Question[] = [
    [`Which accessories do you have for the ${car.name}?`, `We list ${products.length} parts for the ${car.name}. They cover ${kinds.length > 1 ? `${kinds.slice(0, -1).join(", ")} and ${kinds.at(-1)}` : kinds[0]}.`],
    [`Will universal parts fit the ${car.name}?`, "Many can, but the fit depends on the part and your variant. Send our team a photo and the measurements, and we will check before you order."],
    [`Do you deliver ${car.name} parts across India?`, "Yes, we deliver across India, subject to delivery service at your PIN code. Delivery usually takes 7 to 15 days after your order is confirmed."],
  ];
  return (
    <>
      <Breadcrumbs trail={[{ name: "Shop by Car", href: "/cars" }, { name: car.name, href: `/cars/${car.slug}` }]} />
      <PageIntro title={`${car.name} Accessories`} text={CAR_INTRO[car.slug] ?? `Parts listed for the ${car.name}. Tell our team your variant and year, and we will confirm the fit before you order.`} />
      <div className="wrap flex flex-wrap gap-3 pb-10"><ContactButton>Ask About My {car.name.split(" ").at(-1)}</ContactButton><Link href={`/products?brand=${car.brandSlug}&model=${car.modelSlug}`} className="btn btn-outline">Filter These Parts</Link></div>
      <div className="wrap pb-20"><ProductGrid products={products} heading="h2" priorityCount={2} /></div>
      {universal.length > 0 && <section aria-labelledby="universal" className="border-t border-carbon bg-graphite/50"><div className="wrap py-14"><h2 id="universal" className="h-section">Universal Parts.</h2><p className="mt-3 mb-8">Made to suit many cars. Confirm the fit with our team.</p><ProductGrid products={universal} /></div></section>}
      <HelpSection id="faq" title={`${car.name}: Common Questions`} faqs={faqs} guides={["how-to-check-car-parts-fit", "splitter-diffuser-spoiler-side-skirts-difference"]} />
    </>
  );
}
