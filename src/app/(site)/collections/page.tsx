import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { CollectionCards } from "@/components/site/collection-cards";
import { getCollections } from "@/lib/data";
import { imageUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export async function generateMetadata(): Promise<Metadata> {
  const list = await getCollections(), cover = list.find((c) => c.media)?.media;
  return pageMeta({ title: "Collections: Carbon, Performance, Black and More", path: "/collections", description: "Hand-picked car accessories by style: real carbon fibre, performance, all black, interior, European styling and enthusiast builds.", noindex: !list.length, image: cover ? { url: imageUrl(cover, 960), alt: "Collections" } : null });
}
export default async function CollectionsPage() {
  const list = await getCollections();
  return (
    <><Breadcrumbs wide trail={[{ name: "Collections", href: "/collections" }]} />
      <div className="mx-auto max-w-[100rem] px-5 pt-4 pb-20 sm:px-8"><div className="mb-8"><h1 className="font-heading text-4xl leading-none font-bold uppercase lg:text-5xl">Collections</h1><p className="mt-3 text-lg leading-relaxed">Each one starts with a feeling, not a category. Choose the car you want to come home to.</p></div>
        {list.length ? <CollectionCards list={list} /> : <p>New collections are coming soon.</p>}</div></>
  );
}
