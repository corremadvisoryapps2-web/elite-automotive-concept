import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";
import { instagramProfileUrl, telUrl, whatsappUrl } from "@/lib/contact";
import type { CategoryNode } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import type { Settings } from "@/lib/types";
import { LogoImage } from "./header";

export const POLICIES = [
  ["/shipping-policy", "Shipping Policy"], ["/return-and-refund-policy", "Return and Refund Policy"],
  ["/privacy-policy", "Privacy Policy"], ["/terms-and-conditions", "Terms and Conditions"],
] as const;

function Column({ title, links }: { title: string; links: readonly (readonly [string, string])[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="font-heading text-lg font-bold">{title}</h2>
      <ul className="mt-2">{links.map(([href, label]) => <li key={href}><Link href={href} className="inline-block py-1.5 text-sm hover:text-electric">{label}</Link></li>)}</ul>
    </nav>
  );
}

export function Footer({ settings: s, categories, logo }: { settings: Settings; categories: CategoryNode[]; logo: { src: string; width: number; height: number } }) {
  const social = s.social_links as { label: string; url: string }[];
  const row = "flex items-start gap-2.5 py-1.5 text-sm hover:text-electric";
  return (
    <footer className="border-t border-carbon bg-midnight">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.2fr_1.2fr]">
        <div>
          <LogoImage logo={logo} name={s.company_name} className="h-20 max-w-full object-contain object-left" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{s.footer_description}</p>
          <div className="mt-4 max-w-sm not-italic">
            {s.whatsapp_number && <a className={row} href={whatsappUrl(s.whatsapp_number, SITE_URL)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-whatsapp" />WhatsApp</a>}
            {s.instagram_username && <a className={row} href={instagramProfileUrl(s.instagram_username)} target="_blank" rel="noopener noreferrer"><InstagramIcon className="mt-0.5 size-4 shrink-0" />@{s.instagram_username}</a>}
            {s.phone_number && <a className={row} href={telUrl(s.phone_number)}><Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{s.phone_number}</a>}
            {s.email && <a className={row} href={`mailto:${s.email}`}><Mail className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{s.email}</a>}
            {s.address && <p className="flex items-start gap-2.5 py-1.5 text-sm whitespace-pre-line"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{s.address}</p>}
            {social.map((l) => <a key={l.url} className={row} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
          </div>
        </div>
        <Column title="Explore" links={[["/", "Home"], ["/products", "All Products"], ["/new-arrivals", "New Arrivals"], ["/gallery", "Gallery"], ["/about", "About Us"], ["/contact", "Contact Us"], ["/faq", "FAQs"]]} />
        <Column title="Categories" links={categories.flatMap((c) => [[`/category/${c.slug}`, c.name] as const])} />
        <Column title="Policies" links={POLICIES} />
      </div>
      <div className="border-t border-carbon"><div className="wrap flex flex-col justify-between gap-1 py-5 text-sm sm:flex-row"><p>© {new Date().getFullYear()} {s.company_name}. All rights reserved.</p><p>{s.tagline}</p></div></div>
    </footer>
  );
}
