import Link from "next/link";
import { formatPhone, instagramProfileUrl, mapUrl, telUrl, whatsappUrl } from "@/lib/contact";
import type { CategoryNode } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import type { Settings } from "@/lib/types";
import { LogoImage } from "./header";

export const POLICIES = [
  ["/shipping-policy", "Shipping Policy"], ["/return-and-refund-policy", "Return and Refund Policy"],
  ["/warranty-policy", "Warranty Policy"], ["/installation-and-usage-policy", "Installation and Usage"], ["/modification-disclaimer", "Modification Disclaimer"],
  ["/privacy-policy", "Privacy Policy"], ["/terms-and-conditions", "Terms and Conditions"],
] as const;

function Column({ title, links }: { title: string; links: readonly (readonly [string, string])[] }) {
  return (
    <nav aria-label={title} className="max-lg:first-of-type:row-span-2">
      <h2 className="font-heading text-lg font-bold">{title}</h2>
      <ul className="mt-2">{links.map(([href, label]) => <li key={href}><Link href={href} className="flex min-h-10 items-center text-sm leading-snug hover:text-electric lg:min-h-8">{label}</Link></li>)}</ul>
    </nav>
  );
}

export function Footer({ settings: s, categories, logo, garage }: { settings: Settings; categories: CategoryNode[]; logo: { src: string; width: number; height: number }; garage?: boolean }) {
  const social = s.social_links as { label: string; url: string }[];
  const row = "flex min-h-11 lg:min-h-9 items-center text-sm hover:text-electric";
  return (
    <footer className="bg-midnight">
      <div className="wrap grid gap-8 pt-12 pb-8 lg:grid-cols-[1fr_1.3fr] lg:pt-24">
        <LogoImage logo={logo} name={s.company_name} className="h-20 max-w-full object-contain object-left lg:h-32" />
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
          <div>
            {s.phone_number && <a className="font-heading text-3xl leading-none font-bold text-white hover:text-electric" href={telUrl(s.phone_number)}>{formatPhone(s.phone_number)}</a>}
            {s.email && <a className={`${row} mt-2 break-all`} href={`mailto:${s.email}`}>{s.email}</a>}
            {s.whatsapp_number && <a className={row} href={whatsappUrl(s.whatsapp_number, SITE_URL)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            {s.instagram_username && <a className={row} href={instagramProfileUrl(s.instagram_username)} target="_blank" rel="noopener noreferrer">Instagram @{s.instagram_username}</a>}
          </div>
          <div className="text-sm leading-relaxed">
            {s.address && <a className="block whitespace-pre-line hover:text-electric" href={mapUrl(s)} target="_blank" rel="noopener noreferrer">{s.address}</a>}
            {s.business_hours && <p className="mt-3 whitespace-pre-line">{s.business_hours}</p>}
            {social.map((l) => <a key={l.url} className={row} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
          </div>
        </div>
      </div>
      <div className="wrap"><div className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-carbon py-9 lg:gap-10 lg:py-12 lg:grid-cols-4">
        <p className="col-span-2 max-w-sm text-sm leading-relaxed lg:col-span-1">{s.footer_description}</p>
        <Column title="Explore" links={[["/", "Home"], ["/products", "All Products"], ["/collections", "Collections"], ["/build-your-car", "Build Your Car"], ["/new-arrivals", "New Arrivals"], ["/cars", "Shop by Car"], ...(garage ? [["/garage", "The Elite Garage"] as const] : []), ["/guides", "Buying Guides"], ["/wholesale", "Wholesale"], ["/about", "About Us"], ["/contact", "Contact Us"], ["/faq", "FAQs"]]} />
        <Column title="Categories" links={categories.flatMap((c) => [[`/category/${c.slug}`, c.name] as const])} />
        <Column title="Policies" links={POLICIES} />
      </div></div>
      <div className="wrap"><div className="flex flex-col justify-between gap-1 border-t border-carbon py-6 pb-24 sm:pb-6 text-sm sm:flex-row"><p>© {new Date().getFullYear()} {s.company_name}. All rights reserved.</p><p>{s.tagline}</p></div></div>
    </footer>
  );
}
