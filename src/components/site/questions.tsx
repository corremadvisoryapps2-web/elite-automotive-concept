import { Plus } from "lucide-react";
import Link from "next/link";
import { RichText } from "@/components/ui/rich-text";
import { guideBySlug, type Question } from "@/content/guides";
import { questionData } from "@/lib/structured";
import { JsonLd } from "./json-ld";

/** Questions that open and close, with the same words given to search engines. */
export function Questions({ list }: { list: readonly (readonly [string, string])[] }) {
  if (!list.length) return null;
  return (
    <div>
      {list.map(([question, answer]) => (
        <details key={question} className="group border-t border-carbon last-of-type:border-b">
          <summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 font-heading text-xl leading-tight font-semibold text-white hover:text-electric [&::-webkit-details-marker]:hidden">{question}<Plus className="size-5 shrink-0 text-electric transition-transform group-open:rotate-45" aria-hidden="true" /></summary>
          <RichText text={answer} className="pb-6" />
        </details>
      ))}
      <JsonLd data={questionData(list)} />
    </div>
  );
}

/** Advice, questions and links to guides, below a list of products or a product. */
export function HelpSection({ id, title, body, faqs, guides = [] }: { id: string; title: string; body?: string; faqs: Question[]; guides?: string[] }) {
  const reading = guides.map(guideBySlug).filter((g) => !!g);
  return (
    <section aria-labelledby={id} className="border-t border-carbon">
      <div className="wrap grid gap-10 py-14 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-20">
        <div>
          <h2 id={id} className="h-section">{title}</h2>
          {body && <RichText text={body} className="mt-6" />}
          {reading.length > 0 && (
            <div className="mt-8"><p className="font-semibold text-white">Helpful guides</p>
              <ul className="mt-1">{reading.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`} className="inline-flex min-h-11 items-center text-electric underline underline-offset-4 hover:text-electric-hi">{g.title}</Link></li>)}</ul></div>
          )}
        </div>
        <Questions list={faqs} />
      </div>
    </section>
  );
}
