import type { Metadata } from "next";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { POLICIES } from "@/components/site/footer";
import { EmptyState } from "@/components/site/product-card";
import { RichText } from "@/components/ui/rich-text";
import { getPolicy } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ policy: string }> };
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => POLICIES.map(([href]) => ({ policy: href.slice(1) }));
const nameOf = (slug: string) => POLICIES.find(([h]) => h === `/${slug}`)?.[1] ?? "Policy";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { policy } = await params;
  const page = await getPolicy(policy);
  return pageMeta({ title: page?.title ?? nameOf(policy), path: `/${policy}`, noindex: !page, description: `${nameOf(policy)} of Elite Automotive Concepts.` });
}
export default async function PolicyPage({ params }: Props) {
  const { policy } = await params;
  const page = await getPolicy(policy);
  const title = page?.title ?? nameOf(policy);
  return (
    <>
      <Breadcrumbs trail={[{ name: title, href: `/${policy}` }]} />
      <PageIntro title={title} text={page?.published_at ? `Last updated ${formatDate(page.updated_at)}` : undefined} />
      <div className="wrap pb-20">{page ? <RichText text={page.body} className="max-w-3xl" /> : <EmptyState title="This policy is being finalised"><p>Please contact our team and we will answer your question directly.</p><ContactButton /></EmptyState>}</div>
    </>
  );
}
