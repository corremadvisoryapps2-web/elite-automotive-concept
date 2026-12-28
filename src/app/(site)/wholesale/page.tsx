import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { ContactOptions } from "@/components/site/contact";
import { HelpSection } from "@/components/site/questions";
import type { Question } from "@/content/guides";
import { getMenuCategories, getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Wholesale Car Accessories Supplier in Delhi", path: "/wholesale", description: "B2B supplier of imported car accessories in New Delhi. Valvetronic exhausts, spoilers, splitters, steering wheels and more for shops, workshops and resellers." });

const FAQS: Question[] = [
  ["Who can buy wholesale?", "Car accessory shops, workshops, modification studios and online resellers. Businesses are our main customers."],
  ["How do I get wholesale prices?", "Send us the products and the quantity you need. Our team replies with the price and the shipping charge."],
  ["Do you deliver outside Delhi?", "Yes, we deliver across India, subject to delivery service at your PIN code."],
  ["What if a product is defective?", "We exchange a product that is defective or wrong. See our [Return and Refund Policy](/return-and-refund-policy)."],
];

export default async function WholesalePage() {
  const [tree, s] = await Promise.all([getMenuCategories(), getSettings()]);
  return (
    <>
      <Breadcrumbs trail={[{ name: "Wholesale", href: "/wholesale" }]} />
      <PageIntro title="Wholesale Car Accessories" text="We are a New Delhi distributor of imported car accessories, and we work mainly with businesses. If you run a shop, a workshop or an online store, buy your stock from one supplier." />
      <div className="wrap grid gap-12 pb-20 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div>
          <h2 className="h-section">What You Can Order.</h2>
          <div className="mt-6">{tree.map((c) => (
            <section key={c.id} className="border-t border-carbon py-5"><h3 className="font-heading text-2xl font-bold"><Link href={`/category/${c.slug}`} className="hover:text-electric">{c.name}</Link></h3>
              {c.children.length > 0 && <ul className="mt-1 flex flex-wrap gap-x-6">{c.children.map((x) => <li key={x.id}><Link href={`/category/${x.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-electric">{x.name}</Link></li>)}</ul>}</section>
          ))}</div>
        </div>
        <div className="card h-fit min-w-0 p-6 sm:p-8">
          <h2 className="font-heading text-3xl font-bold">Ask for a Price</h2>
          <p className="mt-3 mb-5 leading-relaxed">Send us your shop name, city, the products and the quantity.</p>
          <ContactOptions />
          {s.address && <p className="mt-6 border-t border-carbon pt-5 text-sm whitespace-pre-line">{s.address}</p>}
        </div>
      </div>
      <HelpSection id="faq" title="Wholesale Questions" faqs={FAQS} />
    </>
  );
}
