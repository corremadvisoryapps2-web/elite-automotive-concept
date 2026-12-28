import type { Metadata } from "next";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { Questions } from "@/components/site/questions";
import { getFaqs } from "@/lib/data";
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
        <Questions list={faqs.map((f) => [f.question, f.answer] as const)} />
        <div className="mt-10 flex flex-wrap items-center gap-4"><p>Still have a question?</p><ContactButton /></div>
      </div></div>
    </>
  );
}
