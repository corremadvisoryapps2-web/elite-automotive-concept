import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { SITE_URL } from "@/lib/env";
import { JsonLd } from "./json-ld";

export function Breadcrumbs({ trail, wide }: { trail: { name: string; href: string }[]; /** Lines up with pages that use the full width. */ wide?: boolean }) {
  const all = [{ name: "Home", href: "/" }, ...trail];
  return (
    <nav aria-label="Breadcrumb" className={`${wide ? "mx-auto max-w-[100rem] px-5 sm:px-8" : "wrap"} pt-3 sm:pt-5`}>
      <ol className="flex items-center gap-x-1.5 overflow-x-auto text-sm whitespace-nowrap [scrollbar-width:none] sm:flex-wrap">
        {all.map((c, i) => (
          <li key={c.href} className="flex shrink-0 items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />}
            {i === all.length - 1 ? <span aria-current="page" className="text-white">{c.name}</span> : <Link href={c.href} className="inline-flex min-h-11 items-center hover:text-electric sm:min-h-8">{c.name}</Link>}
          </li>
        ))}
      </ol>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href}` })) }} />
    </nav>
  );
}
export function PageIntro({ title, text, compact }: { title: string; text?: string; compact?: boolean }) {
  return (
    <header className={compact ? "wrap pt-5 pb-7" : "wrap pt-8 pb-10"}>
      <h1 className={compact ? "font-heading text-5xl leading-[0.9] font-bold uppercase sm:text-6xl" : "h-page"}>{title}</h1>
      <div className="redline mt-4" aria-hidden="true" />
      {text && <p className="mt-4 max-w-2xl text-lg leading-relaxed whitespace-pre-line">{text}</p>}
    </header>
  );
}
