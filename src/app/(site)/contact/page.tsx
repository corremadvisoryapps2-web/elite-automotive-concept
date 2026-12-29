import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageSquareWarning } from "lucide-react";
import Link from "next/link";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { ContactOptions } from "@/components/site/contact";
import { LocationMap } from "@/components/site/location";
import { getSections, getSettings } from "@/lib/data";
import { formatPhone, mapUrl } from "@/lib/contact";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Contact Us", path: "/contact", description: "Contact Elite Automotive Concepts for product recommendations, pricing, compatibility, availability and delivery information across India." });

export default async function ContactPage() {
  const [s, sections] = await Promise.all([getSettings(), getSections("contact")]);
  const details = [
    { icon: Mail, label: "Email", value: s.email, href: `mailto:${s.email}` }, { icon: MapPin, label: "Address", value: s.address, href: mapUrl(s) }, { icon: Clock, label: "Business hours", value: s.business_hours }, { icon: MessageSquareWarning, label: "Complaints", value: s.grievance_contact },
  ].filter((d) => d.value);
  return (
    <>
      <Breadcrumbs trail={[{ name: "Contact Us", href: "/contact" }]} />
      <PageIntro title={sections.intro?.heading ?? "Contact Us"} text={sections.intro?.body} />
      <div className="wrap grid gap-10 pb-20 lg:grid-cols-2">
        <div className="card min-w-0 p-6 sm:p-8"><h2 className="mb-5 font-heading text-2xl font-bold">Speak to us directly</h2><ContactOptions />
          {(s.whatsapp_number || s.phone_number || s.instagram_username) && <dl className="mt-6 space-y-1 border-t border-carbon pt-5 text-sm">{[["WhatsApp", s.whatsapp_number && formatPhone(`+${s.whatsapp_number}`)], ["Phone", s.phone_number && formatPhone(s.phone_number)], ["Instagram", s.instagram_username && `@${s.instagram_username}`]].filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-24">{k}</dt><dd className="min-w-0 break-all text-white">{v}</dd></div>)}</dl>}
        </div>
        <div className="space-y-8">
          {details.map(({ icon: Icon, label, value, href }) => <section key={label} className="flex gap-4"><Icon className="mt-1 size-6 shrink-0 text-electric" aria-hidden="true" /><div className="min-w-0"><h2 className="font-heading text-xl font-bold">{label}</h2>{href ? <a href={href} className="whitespace-pre-line text-electric underline underline-offset-4 wrap-anywhere">{value}</a> : <p className="leading-relaxed whitespace-pre-line">{value}</p>}</div></section>)}
          <section><h2 className="font-heading text-xl font-bold">To get a faster answer</h2><p className="mt-2 leading-relaxed">Share your car&apos;s brand, model, variant and manufacturing year, and the product you are interested in. You may also find your answer in our <Link href="/faq" className="text-electric underline underline-offset-4">frequently asked questions</Link>.</p></section>
        </div>
      </div>
      <LocationMap settings={s} />
    </>
  );
}
