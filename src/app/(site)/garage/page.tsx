import type { Metadata } from "next";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { GarageList } from "@/components/site/garage-list";
import { ShareCarButton } from "@/components/site/garage";
import { getBuilds, getCardsById } from "@/lib/data";
import { imageUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export async function generateMetadata(): Promise<Metadata> {
  const [first] = await getBuilds();
  return pageMeta({ title: "The Elite Garage: Real Customer Cars", path: "/garage", description: "Real customer cars with parts from Elite Automotive Concepts. See the before and after photos and the parts on each car.", noindex: !first, image: first ? { url: imageUrl(first.after, 960), alt: first.car } : null });
}
export default async function GaragePage() {
  const builds = await getBuilds(), lead = builds[0], cards = await getCardsById([...new Set(builds.flatMap((b) => b.product_ids))]);
  const list = builds.map((build) => ({ build, kinds: [...new Set(build.product_ids.flatMap((id) => cards.find((c) => c.id === id)?.categoryName ?? []))] }));
  return (
    <>
      <Breadcrumbs trail={[{ name: "The Elite Garage", href: "/garage" }]} />
      <PageIntro title="The Elite Garage" text={lead ? "Real customer cars, shown with the owner's permission. See what changed and which parts were used." : "This is the place for real customer cars. We are collecting the first ones now, and only real photos will appear here."} />
      <div className="wrap pb-20">
        {lead && <GarageList list={list} />}
        <section aria-labelledby="share" className={`flex flex-col gap-6 border-y border-carbon py-10 lg:flex-row lg:items-center lg:justify-between ${lead ? "mt-20" : ""}`}><div><h2 id="share" className="h-section">{lead ? "Is Your Car Next?" : "Be the First."}</h2><p className="mt-3 max-w-xl leading-relaxed">Fitted one of our parts? Send a photo from before, one from after, and the name of the part.</p></div><ShareCarButton className="btn btn-primary min-h-14 shrink-0 px-8 text-base" /></section>
      </div>
    </>
  );
}
