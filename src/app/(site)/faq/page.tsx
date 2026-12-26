import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { JsonLd } from "@/components/site/json-ld";
import { RichText } from "@/components/ui/rich-text";
import { getFaqs } from "@/lib/data";
import { plainText } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Frequently Asked Questions", path: "/faq", description: "Answers about delivery across India, partial COD, returns and exchange, pricing, compatibility, installation and restock at Elite Automotive Concepts." });

export default async function FaqPage() {
  const faqs = await getFaqs();
  return (
    <>
      <Breadcrumbs trail={[{ name: "FAQs", href: "/faq" }]} />
      <PageIntro title="Frequently Asked Questions" />
      <div className="wrap pb-20"><div className="max-w-3xl">
        {faqs.map((f) => (
          <details key={f.id} className="group border-t border-carbon last-of-type:border-b">
            <summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 font-heading text-xl leading-tight font-semibold text-white hover:text-electric [&::-webkit-details-marker]:hidden">{f.question}<Plus className="size-5 shrink-0 text-electric transition-transform group-open:rotate-45" aria-hidden="true" /></summary>
            <RichText text={f.answer} className="pb-6" />
          </details>
        ))}
        <div className="mt-10 flex flex-wrap items-center gap-4"><p>Still have a question?</p><ContactButton /></div>
      </div></div>
      {faqs.length > 0 && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: plainText(f.answer) } })) }} />}
    </>
  );
}
