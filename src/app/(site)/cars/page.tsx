import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { getCarPages } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Shop Car Accessories by Car", path: "/cars", description: "Find accessories made for your car: Volkswagen Polo and Virtus, Suzuki Swift, Honda Civic, Skoda Slavia and more, plus universal parts. Ships across India." });

export default async function CarsPage() {
  const cars = await getCarPages();
  return (
    <>
      <Breadcrumbs trail={[{ name: "Shop by Car", href: "/cars" }]} />
      <PageIntro title="Shop by Car" text="These cars have the most parts made just for them." />
      <div className="wrap pb-20">
        <ul>{cars.map((c) => <li key={c.slug} className="border-t border-carbon last:border-b"><Link href={`/cars/${c.slug}`} className="group flex min-h-24 items-center justify-between gap-6 py-5"><h2 className="font-heading text-4xl leading-none font-bold text-white group-hover:text-electric sm:text-5xl">{c.name}</h2><span className="shrink-0">{c.ids.length} parts</span></Link></li>)}</ul>
        <div className="mt-10 flex flex-wrap items-center gap-4"><p className="max-w-xl">Your car is not here? Many of our parts are universal. Search for your car in <Link href="/products" className="text-electric underline underline-offset-4">All Products</Link>, or ask our team.</p><ContactButton /></div>
      </div>
    </>
  );
}
