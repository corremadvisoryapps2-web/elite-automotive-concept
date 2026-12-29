import { BadgeCheck, CircleHelp, Flag, Wrench } from "lucide-react";
import Link from "next/link";
import { RichText } from "@/components/ui/rich-text";
import { ROAD_USE, type compliance } from "@/lib/compliance";

type Facts = ReturnType<typeof compliance>;
const ICON = { approved: BadgeCheck, track_only: Flag, not_verified: CircleHelp };

/** Two quiet labels near the price. Simple styling and interior parts show none. */
export function ComplianceBadges({ facts }: { facts: Facts }) {
  const Icon = facts.status && ICON[facts.status], badge = "inline-flex min-h-8 items-center gap-2 border px-3 py-1 text-sm font-medium";
  if (!Icon && !facts.pro) return null;
  return (
    <ul aria-label="Fitment and compliance" className="mb-5 flex flex-wrap gap-2">
      {Icon && <li className={`${badge} ${facts.status === "approved" ? "border-in-stock text-in-stock" : "border-silver/40 text-white"}`}><Icon className="size-4 shrink-0" aria-hidden="true" />{ROAD_USE[facts.status!].label}</li>}
      {facts.pro && <li className={`${badge} border-silver/40 text-white`}><Wrench className="size-4 shrink-0" aria-hidden="true" />Professional Installation Recommended</li>}
    </ul>
  );
}

/** Shown under the enquiry button, only for parts that affect noise, emissions, lights or safety. */
export const ComplianceNotice = ({ facts }: { facts: Facts }) => facts.notice ? <p className="mt-3 text-sm leading-relaxed">{facts.notice} <a href="#compliance" className="text-electric underline underline-offset-4">See details</a></p> : null;

/** The same answers in the same order on every product. */
export const ComplianceTable = ({ facts, importer }: { facts: Facts; importer?: string }) => (
  <>
    <dl className="divide-y divide-carbon border-y border-carbon">
      {[...facts.rows, ...(importer ? [{ label: "Importer", text: importer }] : [])].map((r) => <div key={r.label} className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6"><dt className="font-semibold text-white">{r.label}</dt><dd className="min-w-0"><RichText text={r.text} /></dd></div>)}
    </dl>
    <p className="mt-4 text-sm leading-relaxed">More: <Link href="/installation-and-usage-policy" className="text-electric underline underline-offset-4">Installation and Usage</Link>, <Link href="/warranty-policy" className="text-electric underline underline-offset-4">Warranty</Link> and <Link href="/modification-disclaimer" className="text-electric underline underline-offset-4">Modification Disclaimer</Link>.</p>
  </>
);

/** Beside every exhaust promotion that is not a product page. */
export const RoadUseNote = () => (
  <div className="border-l-2 border-electric pl-4"><p className="flex items-center gap-2 font-semibold text-white"><CircleHelp className="size-4.5 shrink-0" aria-hidden="true" />{ROAD_USE.not_verified.label}</p>
    <p className="mt-1 max-w-md text-sm leading-relaxed">Closing the valve does not make an exhaust road legal. Ask your RTO before fitting. <Link href="/guides/are-modified-exhausts-legal-in-india" className="text-electric underline underline-offset-4">Read the rules</Link></p></div>
);
