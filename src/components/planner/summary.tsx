"use client";
import { Bookmark, CircleCheck, Download, Gift, Share2, X } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { ContactButton, useContactInfo } from "@/components/site/contact";
import { WhatsAppIcon } from "@/components/ui/icons";
import { sendEnquiry } from "@/lib/actions/enquiries";
import { whatsappUrl } from "@/lib/contact";
import type { PlannerPart } from "@/lib/data";
import { carName, FIT_LABEL, type Fit } from "@/lib/fit";
import { formatPrice } from "@/lib/format";
import { planCost, planMessage, planQuery, priceText, type Plan } from "@/lib/planner";
import { emit, track } from "@/lib/track";
import type { ActionState } from "@/lib/types";

export type Chosen = PlannerPart & { fit: Exclude<Fit, "no"> };
const BUDGETS = ["Up to ₹25,000", "₹25,000 to ₹50,000", "₹50,000 to ₹1,00,000", "Above ₹1,00,000"];

export function PlannerSummary({ plan, items, siteUrl, gift, picture, saved, onSave, onRemove }: { plan: Plan; items: Chosen[]; siteUrl: string; gift: string; /** The AI picture on show. */ picture: string | null; saved: boolean; onSave: () => void; onRemove: (id: string) => void }) {
  const cost = planCost(items), info = useContactInfo(), [said, setSaid] = useState(""), [busy, setBusy] = useState(false), [note, setNote] = useState("");
  const link = `${siteUrl}/build-your-car?${planQuery(plan)}`, message = planMessage(plan, items, siteUrl, note);
  const share = async () => {
    const data = { title: `My ${carName(plan.car)} build`, text: `My ${carName(plan.car)} build with parts from Elite Automotive Concepts`, url: link };
    emit("planner_share", { parts: items.length });
    try { if (navigator.share) { await navigator.share(data); return; } await navigator.clipboard.writeText(link); setSaid("Link copied. Send it to anyone."); } catch (e) { if ((e as Error).name !== "AbortError") setSaid(`Copy this link: ${link}`); }
  };
  const download = async () => {
    setBusy(true); setSaid("");
    try { const { buildImage } = await import("./build-image"), url = URL.createObjectURL(await buildImage(plan, items, siteUrl, picture)), a = Object.assign(document.createElement("a"), { href: url, download: `my-${plan.car.model}-build.png` }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); setSaid("Your build summary is downloaded."); emit("planner_download", {}); } catch { setSaid("The summary could not be made on this device. You can share the link instead."); }
    setBusy(false);
  };
  const line = (label: string, value: string, strong?: boolean) => <div className={`flex items-baseline justify-between gap-4 py-2.5 ${strong ? "border-t-2 border-white pt-4" : ""}`}><dt className={strong ? "font-semibold text-white" : ""}>{label}</dt><dd className={`text-right text-white ${strong ? "font-heading text-4xl leading-none font-bold" : ""}`}>{value}</dd></div>;
  return (
    <section id="my-build" aria-labelledby="my-build-title" className="paper scroll-mt-20">
      <div className="mx-auto grid max-w-[100rem] gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_26rem] lg:gap-20 lg:py-20">
        <div className="min-w-0">
          <h2 id="my-build-title" className="h-display">Your Build.</h2><p className="mt-4 text-lg">{carName(plan.car)}, {plan.colour}</p>
          <ol className="mt-9 border-t border-carbon">{items.map((p) => (
            <li key={p.id} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-x-4 gap-y-1 border-b border-carbon py-4 sm:grid-cols-[9rem_1fr_auto] sm:gap-x-7">
              {p.photo ? <img src={p.photo} alt="" width={300} height={300} loading="lazy" className="aspect-square w-full object-cover" /> : <span className="aspect-square w-full bg-carbon" />}
              <div className="min-w-0"><h3 className="font-heading text-2xl leading-none font-semibold sm:text-3xl"><Link href={`/products/${p.slug}`} className="hover:text-electric">{p.name}</Link></h3><p className="mt-2 text-white">{priceText(p)}</p>
                <p className="mt-1 text-sm">{p.fitting === null ? "Fitting: to be quoted" : `Fitting: about ${formatPrice(p.fitting)}`}</p><p className="text-sm">{FIT_LABEL[p.fit]}</p>{p.unverified && <p className="text-sm">Road-use approval not verified</p>}</div>
              <button type="button" onClick={() => onRemove(p.id)} aria-label={`Remove ${p.name}`} className="btn btn-quiet size-11 !p-0 hover:text-midnight"><X className="size-5" /></button>
            </li>))}</ol>
          {items.some((p) => p.unverified) && <p className="mt-5 max-w-2xl border-l-2 border-electric pl-4 text-sm leading-relaxed">A part that fits your car is not automatically allowed on the road. For the parts marked above, check the noise, emission and vehicle rules with your RTO before fitting. <Link href="/modification-disclaimer" className="text-electric underline underline-offset-4">Read the modification rules</Link></p>}
        </div>

        <aside aria-label="Estimated cost" className="self-start lg:sticky lg:top-28">
          <h3 className="font-heading text-3xl font-bold uppercase">Estimated Cost</h3>
          <dl className="mt-4">{line("Parts", cost.parts ? `${cost.from ? "From " : ""}${formatPrice(cost.parts)}` : "To be quoted")}{line("Fitting", cost.fitting ? `About ${formatPrice(cost.fitting)}` : "To be quoted")}{cost.toQuote > 0 && line("Price on request", `${cost.toQuote} of ${items.length} parts`)}{line("Estimate", cost.total ? `${cost.from || cost.toQuote || cost.fittingToQuote ? "From " : ""}${formatPrice(cost.total)}` : "On request", true)}</dl>
          <p className="mt-3 text-sm leading-relaxed">An estimate, not a quotation. Shipping is not included. Our team confirms the final price before you order.</p>
          {gift && <p className="mt-4 flex items-center gap-2.5 text-sm text-white"><Gift className="size-4.5 shrink-0" aria-hidden="true" />{gift}</p>}
          <div className="mt-6 grid gap-3">
            {info.whatsapp ? <a href={whatsappUrl(info.whatsapp, siteUrl, null, message)} target="_blank" rel="noopener noreferrer" onClick={() => track({ type: "click", product: null, channel: "whatsapp", page: "/build-your-car" })} className="btn min-h-14 bg-whatsapp text-lg text-[#050505] hover:brightness-105"><WhatsAppIcon className="size-5" />Send on WhatsApp</a> : <ContactButton ask={{ title: "Send your build", intro: "Choose how you would like to reach us.", message }} className="btn btn-primary min-h-14 text-lg">Send My Build</ContactButton>}
            <div className="grid grid-cols-3 gap-2">{([[Bookmark, saved ? "Saved" : "Save", () => { onSave(); setSaid("Saved on this device."); }], [Share2, "Share", share], [Download, busy ? "Wait…" : "Download", download]] as const).map(([Icon, label, go]) => <button key={label} type="button" onClick={go} disabled={busy} className="btn btn-outline min-h-12 !px-2"><Icon className="size-4.5" aria-hidden="true" />{label}</button>)}</div>
            <p role="status" className="text-sm break-words empty:hidden">{said}</p>
          </div>
        </aside>
      </div>
      <QuoteForm plan={plan} count={items.length} note={note} setNote={setNote} whatsapp={info.whatsapp ? whatsappUrl(info.whatsapp, siteUrl, null, message) : ""} />
    </section>
  );
}

function QuoteForm({ plan, count, note, setNote, whatsapp }: { plan: Plan; count: number; note: string; setNote: (v: string) => void; whatsapp: string }) {
  const [state, action] = useActionState<ActionState, FormData>(sendEnquiry, null), [pending, start] = useTransition(), started = useRef(0);
  useEffect(() => { started.current = Date.now(); }, []);
  const input = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => <div><label className="label" htmlFor={`q-${name}`}>{label}</label><input id={`q-${name}`} name={name} className="field" {...props} /></div>;
  return (
    <div className="border-t border-carbon"><div className="mx-auto grid max-w-[100rem] gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-20">
      <div><h3 className="h-section">Get a Quotation.</h3><p className="mt-4 max-w-md text-lg leading-relaxed">Prefer that we contact you? Send your build with your number. We check the fit, the price and the fitting for your car.</p></div>
      {state?.ok ? (
        <div role="status" className="self-start border-t-4 border-electric bg-graphite p-6 sm:p-8"><p className="flex gap-3 text-xl text-white"><CircleCheck className="mt-0.5 size-6 shrink-0" aria-hidden="true" />{state.message}</p>{whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn mt-6 bg-whatsapp text-[#050505]"><WhatsAppIcon className="size-5" />Send it on WhatsApp too</a>}</div>
      ) : (
        <form noValidate className="space-y-5" onSubmit={(e) => { e.preventDefault(); if (!e.currentTarget.reportValidity()) return; const data = new FormData(e.currentTarget); data.set("plan", JSON.stringify(plan)); data.set("started", String(started.current)); emit("planner_enquiry", { parts: count }); start(() => action(data)); }}>
          <div className="grid gap-5 sm:grid-cols-2">{input("name", "Your name", { required: true, minLength: 2, maxLength: 80, autoComplete: "name" })}{input("phone", "Phone number", { required: true, type: "tel", inputMode: "tel", maxLength: 20, autoComplete: "tel" })}{input("email", "Email (optional)", { type: "email", maxLength: 254, autoComplete: "email" })}{input("city", "City (optional)", { maxLength: 80, autoComplete: "address-level2" })}</div>
          <div className="grid gap-5 sm:grid-cols-2"><div><label className="label" htmlFor="q-budget">Budget (optional)</label><select id="q-budget" name="budget" className="field"><option value="">Not sure yet</option>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select></div>
            <fieldset><legend className="label">Contact me by</legend><div className="flex min-h-11 items-center gap-6">{[["whatsapp", "WhatsApp"], ["call", "Phone call"]].map(([v, l], i) => <label key={v} className="flex min-h-11 items-center gap-2 text-white"><input type="radio" name="contact_by" value={v} defaultChecked={!i} className="size-5 accent-electric" />{l}</label>)}</div></fieldset></div>
          <div><label className="label" htmlFor="q-message">Anything else? (optional)</label><textarea id="q-message" name="message" rows={3} maxLength={1500} className="field" placeholder="For example: alloy wheels, or a part you did not find here" value={note} onChange={(e) => setNote(e.target.value)} /></div>
          <div aria-hidden="true" className="absolute -left-[999rem]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <label className="flex gap-3 text-sm leading-relaxed"><input type="checkbox" name="consent" required className="mt-0.5 size-5 shrink-0 accent-electric" /><span>Elite Automotive Concepts may store these details and contact me about this request. <Link href="/privacy-policy" target="_blank" className="text-electric underline underline-offset-4">Privacy Policy</Link></span></label>
          {state && !state.ok && <p role="alert" className="border-l-4 border-racing pl-4 font-medium text-white">{state.message}</p>}
          <button disabled={pending} className="btn btn-primary min-h-14 w-full px-10 text-lg sm:w-auto">{pending ? "Sending…" : "Request My Quotation"}</button>
        </form>
      )}
    </div></div>
  );
}
