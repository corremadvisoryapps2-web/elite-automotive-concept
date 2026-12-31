import { Suspense } from "react";
import { HelpSection } from "@/components/site/questions";
import { getPlannerParts, getSections, getVehicleOptions } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { formatPrice } from "@/lib/format";
import { publicDb } from "@/lib/supabase/public";
import { Examples } from "./examples";
import { Planner } from "./planner";

const FAQS: [string, string][] = [
  ["Will the parts fit my car?", "You only see parts that are listed for your model, and universal parts. Universal parts can need trimming or an adapter. Our team confirms every part for your variant and year before you order."],
  ["Is the estimate the final price?", "No. It adds up the prices shown on this website. Parts without a price, shipping and any extra workshop work are quoted by our team."],
  ["Are the parts allowed on the road?", "A part that fits is not automatically road legal. Parts that affect noise, emissions, lights or safety are marked when we do not hold an approval document. Check with your RTO before fitting."],
];
const CONCEPT: [string, string] = ["Why does the page not show my own car?", "We do not have exact 3D models of every car and part. A computer guess could mislead you, so you see a concept car for the colour and place, and real photos of each part."];
const paid = (price: number): [string, string][] => [
  ["How can I see a product on my own car?", `Choose your car and press “See It on My Car” under a product. Message or call our team${price ? ` and pay ${formatPrice(price)} for each product` : ""}. We give you an access code for your email address. A product on the outside of the car is shown from the front, side and rear. A product inside the car is shown inside. Choosing parts and asking for a quotation is free.`],
  ["Is that exactly how my car will look?", "No. AI makes the picture from your car, your colour and our product photos. It gives you a good idea, but small details, sizes and the fit can differ. Look at the real photos of each part, and ask our team before you order."],
];
export async function PlannerPage({ ai }: { ai: boolean }) {
  const [vehicles, parts, sections, { data: price }] = await Promise.all([getVehicleOptions(), getPlannerParts(), getSections("home"), publicDb.rpc("preview_price", {}, { get: true })]), offer = sections.hero_gift;
  return (
    <>
      <link rel="preload" as="image" href="/machine/paint/white-front-tall.webp" media="(max-width: 639px)" fetchPriority="high" /><link rel="preload" as="image" href="/machine/paint/white-front-wide.webp" media="(min-width: 640px)" fetchPriority="high" />
      <header id="plan-start" className="scroll-mt-20 mx-auto max-w-[100rem] px-5 pt-8 pb-4 sm:px-8 lg:pt-10 lg:pb-0"><h1 className="h-display">Build Your Car.</h1><p className="mt-4 max-w-xl text-lg leading-relaxed">Choose your car, find the products for it and see what they could cost.{ai && <> Then see your favourite on your own car. <a href="#examples" className="font-semibold text-electric underline underline-offset-4">See examples</a></>}</p></header>
      <Suspense fallback={<div role="status" className="mx-auto min-h-[70svh] max-w-[100rem] px-5 py-10 sm:px-8">Loading…</div>}>
        <Planner ai={ai} price={price || null} vehicles={vehicles} parts={parts.filter((p) => p.photo)} siteUrl={SITE_URL} gift={offer ? `${`${offer.heading} ${offer.body}`.replace(/\s+/g, " ").trim().replace(/\.$/, "")}.` : ""} />
      </Suspense>
      {ai && <Examples price={price ? formatPrice(price) : ""} parts={parts.map(({ slug, name, photo }) => ({ slug, name, photo }))} />}
      <HelpSection id="build-help" title="Good to Know" faqs={[...FAQS, ...(ai ? paid(price ?? 0) : [CONCEPT])]} />
    </>
  );
}
