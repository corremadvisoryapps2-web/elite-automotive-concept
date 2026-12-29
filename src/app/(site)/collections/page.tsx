import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { CollectionIndex } from "@/components/site/collection-index";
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
      <div className="mx-auto flex max-w-[100rem] flex-col px-5 pt-6 pb-20 sm:px-8 lg:min-h-[max(40rem,calc(100svh-6rem))] lg:pb-12"><div className="mb-10 lg:mb-8 lg:flex lg:items-end lg:justify-between lg:gap-10"><h1 className="h-display">Collections.</h1><p className="mt-4 max-w-md text-lg leading-relaxed">Each one starts with a feeling, not a category. Choose the car you want to come home to.</p></div>
        {list.length ? <CollectionIndex list={list} heading="h2" /> : <p>New collections are coming soon.</p>}</div></>
  );
}
