import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { SmartLink } from "@/components/site/smart-link";
import { ItemIcon } from "@/components/ui/icons";
import { MediaImage } from "@/components/ui/media-image";
import { getSections } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "About Us", path: "/about", description: "Elite Automotive Concepts is an Indian proprietorship firm distributing imported automotive accessories, performance-oriented upgrades and universal car styling products." });

export default async function AboutPage() {
  const s = await getSections("about");
  return (
    <>
      <Breadcrumbs trail={[{ name: "About Us", href: "/about" }]} />
      {s.intro && (
        <div className="wrap grid gap-10 pt-10 pb-16 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div><h1 className="h-page">{s.intro.heading}</h1><div className="redline mt-6" aria-hidden="true" />{s.intro.media && <MediaImage media={s.intro.media} sizes="(min-width: 1024px) 45vw, 100vw" className="mt-8 w-full rounded" />}</div>
          <div className="space-y-5 text-lg leading-relaxed">{s.intro.body.split(/\n{2,}/).map((p) => <p key={p}>{p}</p>)}</div>
        </div>
      )}
      <div className="border-y border-carbon bg-graphite"><div className="wrap grid gap-12 py-16 md:grid-cols-2">
        {[s.mission, s.vision].filter(Boolean).map((x) => <section key={x.key}><h2 className="font-heading text-4xl font-bold">{x.heading}</h2><p className="mt-4 max-w-lg text-lg leading-relaxed">{x.body}</p></section>)}
      </div></div>
      {s.commitment && (
        <section className="wrap section">
          <h2 className="h-section">{s.commitment.heading}</h2>
          <ul className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">{s.commitment.items.map((i) => <li key={i.title} className="flex items-center gap-4 font-heading text-xl font-semibold text-white"><ItemIcon name={i.icon} className="size-7 shrink-0 text-electric" />{i.title}</li>)}</ul>
          <p className="mt-10 max-w-2xl text-lg leading-relaxed whitespace-pre-line">{s.commitment.body}</p>
        </section>
      )}
      {s.closing && <section className="wrap flex flex-col items-center pb-24 text-center"><p className="font-display text-2xl leading-snug text-white sm:text-4xl">{s.closing.heading}</p><div className="chevron mt-6 mb-8" aria-hidden="true" /><SmartLink href={s.closing.cta_href} label={s.closing.cta_label} className="btn btn-primary min-h-13 px-8 text-base" /></section>}
    </>
  );
}
