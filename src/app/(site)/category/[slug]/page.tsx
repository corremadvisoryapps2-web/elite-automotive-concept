import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { CatalogueView, type SearchParams } from "@/components/site/catalogue-view";
import { MediaImage } from "@/components/ui/media-image";
import { getCategories, getCategoryCounts, getMenuCategories } from "@/lib/data";
import { imageUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";
import { CATEGORY_HELP } from "@/content/categories";
import { ValveExplainer } from "@/components/site/valve-explainer";
import { hasValve } from "@/lib/compliance";
import { HelpSection } from "@/components/site/questions";

type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams };

async function load(slug: string) {
  const [{ bySlug, byId }, menu] = await Promise.all([getCategories(), getMenuCategories()]);
  const category = bySlug.get(slug);
  if (!category) notFound();
  const parent = category.parent_id ? byId.get(category.parent_id) : undefined;
  return { category, parent, siblings: menu.find((t) => t.id === (parent ?? category).id)?.children ?? [] };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { category: c } = await load((await params).slug), help = CATEGORY_HELP[c.slug], counts = await getCategoryCounts();
  const empty = !!counts && !counts.has(c.id) && !(await getMenuCategories()).some((m) => m.id === c.id);
  return pageMeta({
    title: c.seo_title || help?.title || `${c.name} in India`, description: c.seo_description || help?.description || c.description || `${c.name} from Elite Automotive Concepts, delivered across India.`, path: `/category/${c.slug}`,
    noindex: empty || Object.keys(await searchParams).length > 0, image: c.media?.kind === "image" ? { url: imageUrl(c.media, 960), alt: c.media.alt || c.name } : null,
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category: c, parent, siblings } = await load((await params).slug);
  const image = c.media ?? parent?.media;
  const chip = (href: string, name: string, active: boolean) => <li key={href}><Link href={href} aria-current={active ? "page" : undefined} className={`btn whitespace-nowrap ${active ? "btn-primary" : "btn-outline bg-midnight/60"}`}>{name}</Link></li>;
  return (
    <>
      <Breadcrumbs trail={[...(parent ? [{ name: parent.name, href: `/category/${parent.slug}` }] : []), { name: c.name, href: `/category/${c.slug}` }]} />
      <header className="relative isolate mt-4 mb-7 overflow-hidden border-y border-carbon">
        {image && <div className="absolute inset-0 -z-10"><MediaImage media={image} alt="" sizes="100vw" priority className="[mask-image:linear-gradient(90deg,transparent,#000_55%)] size-full object-cover sm:ml-auto sm:w-3/5" /><div className="scrim-x absolute inset-0 max-sm:bg-midnight/60" /></div>}
        <div className="wrap py-8 sm:py-12">
          <h1 className="h-page max-w-2xl">{c.name}</h1>
          <div className="redline mt-4" aria-hidden="true" />
          {c.description && <p className="mt-4 max-w-xl text-lg leading-relaxed text-white">{c.description}</p>}
          {siblings.length > 0 && <ul className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:max-w-3xl sm:flex-wrap sm:px-0">{chip(`/category/${(parent ?? c).slug}`, "All", !parent)}{siblings.map((s) => chip(`/category/${s.slug}`, s.name, s.id === c.id))}</ul>}
        </div>
      </header>
      <CatalogueView path={`/category/${c.slug}`} searchParams={searchParams} category={c.slug} />
      {hasValve(c.slug) && <ValveExplainer />}
      {CATEGORY_HELP[c.slug] && <HelpSection id="help" {...CATEGORY_HELP[c.slug]} title={`${c.name}: What to Know`} />}
    </>
  );
}
