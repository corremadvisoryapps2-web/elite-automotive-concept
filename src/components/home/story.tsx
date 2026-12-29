import { Photo } from "@/components/site/product-card";
import { SmartLink } from "@/components/site/smart-link";
import type { Media, Section } from "@/lib/types";

export type Chapter = { title: string; text: string; media: Media | null };
/** What the brand stands for, told through close-up photos of real products. */
export function Story({ section: s, chapters }: { section: Section; chapters: Chapter[] }) {
  return (
    <section aria-labelledby="story" className="paper overflow-x-clip">
      <div className="mx-auto grid max-w-[100rem] gap-12 px-5 py-16 sm:px-8 lg:h-(--free) lg:grid-cols-[1fr_1.9fr] lg:gap-14 lg:py-[clamp(1.75rem,5.5svh,7rem)]">
        <div className="flex flex-col lg:justify-between">
          <h2 id="story" className="h-display lg:!text-[clamp(3rem,min(6vw,13svh),7rem)]">{s.heading}</h2>
          <div className="mt-6"><p className="max-w-md text-lg leading-relaxed whitespace-pre-line">{s.body}</p><SmartLink href={s.cta_href} label={s.cta_label} className="mt-4 inline-flex min-h-11 items-center font-semibold text-white underline decoration-2 underline-offset-8 hover:text-electric" /></div>
        </div>
        <ul tabIndex={0} aria-label="Our approach" className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:p-0 lg:min-h-0">{chapters.map((c, i) => (
          <li key={c.title} className={`flex w-[72vw] shrink-0 snap-center flex-col sm:w-auto lg:min-h-0 ${i % 2 ? "lg:pt-[6svh]" : ""}`}>
            {c.media && <div className="aspect-4/5 overflow-hidden bg-graphite lg:aspect-auto lg:min-h-0 lg:flex-1"><Photo media={c.media} alt={c.media.alt} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 72vw" className="size-full object-cover" /></div>}
            <h3 className="mt-5 font-heading text-3xl leading-none font-bold uppercase lg:mt-4 lg:text-2xl xl:text-3xl">{c.title}</h3><p className="mt-3 leading-relaxed lg:mt-2 lg:text-sm xl:text-base">{c.text}</p>
          </li>))}</ul>
      </div>
    </section>
  );
}
