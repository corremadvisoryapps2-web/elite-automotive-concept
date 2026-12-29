import type { Metadata } from "next";
import { Suspense } from "react";
import { Planner } from "@/components/planner/planner";
import { HelpSection } from "@/components/site/questions";
import { getPlannerParts, getSections, getVehicleOptions } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Build Your Car: Plan Your Modification and Estimate the Cost", path: "/build-your-car", description: "Choose your car, pick parts that are listed for it, see an estimate and ask for one quotation. Free, with no account." });
const FAQS: [string, string][] = [
  ["Will the parts fit my car?", "You only see parts that are listed for your model, and universal parts. Universal parts can need trimming or an adapter. Our team confirms every part for your variant and year before you order."],
  ["Is the estimate the final price?", "No. It adds up the prices shown on this website. Parts without a price, shipping and any extra workshop work are quoted by our team."],
  ["Are the parts allowed on the road?", "A part that fits is not automatically road legal. Parts that affect noise, emissions, lights or safety are marked when we do not hold an approval document. Check with your RTO before fitting."],
  ["Why does the page not show my own car?", "We do not have exact 3D models of every car and part. A computer guess could mislead you, so you see a concept car for the colour and place, and real photos of each part."],
];
export default async function BuildYourCarPage() {
  const [vehicles, parts, sections] = await Promise.all([getVehicleOptions(), getPlannerParts(), getSections("home")]), offer = sections.hero_gift;
  return (
    <>
      <link rel="preload" as="image" href="/machine/paint/white-front-tall.webp" media="(max-width: 639px)" fetchPriority="high" /><link rel="preload" as="image" href="/machine/paint/white-front-wide.webp" media="(min-width: 640px)" fetchPriority="high" />
      <header className="mx-auto max-w-[100rem] px-5 pt-8 pb-4 sm:px-8 lg:pt-10 lg:pb-0"><h1 className="h-display">Build Your Car.</h1><p className="mt-4 max-w-xl text-lg leading-relaxed">Choose your car, pick real parts for it and see what it could cost.</p></header>
      <Suspense fallback={<div role="status" className="mx-auto min-h-[70svh] max-w-[100rem] px-5 py-10 sm:px-8">Loading…</div>}>
        <Planner vehicles={vehicles} parts={parts.filter((p) => p.photo)} siteUrl={SITE_URL} gift={offer ? `${`${offer.heading} ${offer.body}`.replace(/\s+/g, " ").trim().replace(/\.$/, "")}.` : ""} />
      </Suspense>
      <HelpSection id="build-help" title="Good to Know" faqs={FAQS} />
    </>
  );
}
