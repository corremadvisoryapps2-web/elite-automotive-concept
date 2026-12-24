import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { CatalogueView, type SearchParams } from "@/components/site/catalogue-view";
import { MediaImage } from "@/components/ui/media-image";
import { getCategories } from "@/lib/data";
import { imageUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams };

async function load(slug: string) {
  const { bySlug, byId, tree } = await getCategories();
  const category = bySlug.get(slug);
  if (!category) notFound();
  const parent = category.parent_id ? byId.get(category.parent_id) : undefined;
  return { category, parent, siblings: tree.find((t) => t.id === (parent ?? category).id)?.children ?? [] };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { category: c } = await load((await params).slug);
  return pageMeta({
    title: c.seo_title || `${c.name} India`, description: c.seo_description || c.description || `${c.name} from Elite Automotive Concepts, delivered across India.`, path: `/category/${c.slug}`,
    noindex: Object.keys(await searchParams).length > 0, image: c.media?.kind === "image" ? { url: imageUrl(c.media, 960), alt: c.media.alt || c.name } : null,
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category: c, parent, siblings } = await load((await params).slug);
  const image = c.media ?? parent?.media;
  const chip = (href: string, name: string, active: boolean) => <li key={href}><Link href={href} aria-current={active ? "page" : undefined} className={`btn ${active ? "btn-primary" : "btn-outline bg-midnight/60"}`}>{name}</Link></li>;
  return (
    <>
      <Breadcrumbs trail={[...(parent ? [{ name: parent.name, href: `/category/${parent.slug}` }] : []), { name: c.name, href: `/category/${c.slug}` }]} />
      <header className="relative isolate mt-6 mb-10 overflow-hidden border-y border-carbon">
        {image && <div className="absolute inset-0 -z-10"><MediaImage media={image} alt="" sizes="100vw" priority className="[mask-image:linear-gradient(90deg,transparent,#000_55%)] size-full object-cover sm:ml-auto sm:w-3/5" /><div className="scrim-x absolute inset-0 max-sm:bg-midnight/60" /></div>}
        <div className="wrap py-12 sm:py-16">
          <h1 className="h-page max-w-2xl">{c.name}</h1>
          <div className="redline mt-4" aria-hidden="true" />
          {c.description && <p className="mt-4 max-w-xl text-lg leading-relaxed text-white">{c.description}</p>}
          {siblings.length > 0 && <ul className="mt-7 flex max-w-3xl flex-wrap gap-2">{chip(`/category/${(parent ?? c).slug}`, "All", !parent)}{siblings.map((s) => chip(`/category/${s.slug}`, s.name, s.id === c.id))}</ul>}
        </div>
      </header>
      <CatalogueView path={`/category/${c.slug}`} searchParams={searchParams} category={c.slug} />
    </>
  );
}
