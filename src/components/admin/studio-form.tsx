"use client";
import { Ban, Check, Copy, KeyRound, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { addPreviewCustomer, addProducts, deletePreviewCustomer, renewCode, saveStudioSettings, setPreviewActive } from "@/lib/actions/studio";
import { formatPrice } from "@/lib/format";
import { ActionButton, ActionForm, Text } from "./ui";

const QUICK = [0, 15, 30, 50, 100], COST = 6;
export function StudioForm({ daily, price }: { daily: number; price: number }) {
  const [day, setDay] = useState(String(daily)), n = Number(day);
  return (
    <ActionForm action={saveStudioSettings} submit="Save" className="space-y-6">
      <div><label htmlFor="preview_price" className="label">Price for one product, in ₹</label><input id="preview_price" name="preview_price" type="number" inputMode="numeric" min={0} max={100000} required defaultValue={price} className="field max-w-40 text-lg" /><p className="hint">Shown on Build Your Car. With 0, customers see no price and ask your team.</p></div>
      <div><label htmlFor="daily_limit" className="label">All customers together, new pictures a day</label>
        <input id="daily_limit" name="daily_limit" type="number" inputMode="numeric" min={0} max={500} required value={day} onChange={(e) => setDay(e.target.value)} className="field max-w-40 text-lg" />
        <div role="group" aria-label="Quick choices" className="mt-3 flex flex-wrap gap-2">{QUICK.map((q) => <button key={q} type="button" aria-pressed={day === String(q)} onClick={() => setDay(String(q))} className={`btn ${day === String(q) ? "bg-white text-midnight" : "btn-outline"}`}>{q || "Stop"}</button>)}</div>
        <p className="hint" role="status">{day === "" || !Number.isInteger(n) || n < 0 ? "Write a whole number." : n === 0 ? "No new pictures. Pictures made before still show for free." : `Costs at most about ₹${(n * COST).toLocaleString("en-IN")} a day. One product needs up to 6 new pictures, so this is enough for about ${Math.max(1, Math.floor(n / 6))} new ${n < 12 ? "product" : "products"} a day.`}</p></div>
    </ActionForm>
  );
}

export function AddCustomer({ price }: { price: number }) {
  const [count, setCount] = useState("1"), n = Number(count);
  return (
    <ActionForm action={addPreviewCustomer} submit="Allow This Customer" resetOnDone onDone={(r) => r.ok && setCount("1")} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2"><Text label="Customer's email" name="email" type="email" required maxLength={254} autoComplete="off" /><div><label htmlFor="allowed" className="label">Number of products</label><input id="allowed" name="allowed" type="number" inputMode="numeric" min={1} max={500} required value={count} onChange={(e) => setCount(e.target.value)} className="field" />{price > 0 && n > 0 && <p className="hint">Take {formatPrice(price * n)} from the customer first.</p>}</div>
        <Text label="Name (optional)" name="name" maxLength={80} autoComplete="off" /><Text label="WhatsApp number (optional)" name="phone" type="tel" maxLength={20} autoComplete="off" hint="Then you can send the code with one press." /></div>
      <Text label="Note for you (optional)" name="note" maxLength={300} hint="For example: paid ₹150 by UPI on 30 December" />
    </ActionForm>
  );
}

export type PreviewRow = { id: string; email: string; name: string; phone: string; note: string; code: string; allowed: number; active: boolean; seen: string; unlocks: { id: string; text: string }[] };
export function CustomerCard({ c, siteUrl }: { c: PreviewRow; siteUrl: string }) {
  const [copied, setCopied] = useState(false), [more, setMore] = useState("1"), n = Math.trunc(Number(more)), used = c.unlocks.length, code = `${c.code.slice(0, 4)}-${c.code.slice(4)}`, who = c.name || c.email;
  const message = `Hello${c.name ? ` ${c.name}` : ""}, your car preview from Elite Automotive Concepts is ready.\n\n1. Open ${siteUrl}/build-your-car\n2. Press “I have an access code”\n3. Email: ${c.email}\n4. Access code: ${code}\n\nYou can see ${c.allowed} ${c.allowed === 1 ? "product" : "products"} on your car. Please choose the car, colour and product carefully, because they cannot be changed afterwards.`;
  return (
    <li className={`card p-5 ${c.active ? "" : "opacity-70"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-heading text-xl font-bold break-all">{who}</h3><p className="text-sm break-all">{[c.name && c.email, c.phone].filter(Boolean).join(", ")}</p>{c.note && <p className="mt-1 text-sm">{c.note}</p>}</div>
        <div className="text-right"><p className="font-heading text-2xl font-bold text-white">{used} of {c.allowed} used</p><p className="text-sm">{c.active ? c.seen : "Blocked"}</p></div></div>
      <p className="mt-3">Access code: <strong className="font-mono text-lg tracking-wider text-white">{code}</strong></p>
      {used > 0 && <ul className="mt-3 list-disc space-y-1 border-t border-carbon pt-3 pl-5 text-sm">{c.unlocks.map((u) => <li key={u.id}>{u.text}</li>)}</ul>}
      <div className="mt-4 flex flex-wrap items-end gap-2">
        <a href={`https://wa.me/${c.phone ? intl(c.phone) : ""}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp text-midnight"><WhatsAppIcon className="size-4" />Send Code on WhatsApp</a>
        <button type="button" className="btn btn-outline" onClick={async () => { try { await navigator.clipboard.writeText(message); setCopied(true); } catch { /* not allowed on this device */ } }}><Copy className="size-4" aria-hidden="true" />{copied ? "Copied" : "Copy Message"}</button>
        <span className="flex items-end gap-1"><input aria-label={`Products to add for ${who}`} type="number" inputMode="numeric" min={1} max={500} value={more} onChange={(e) => setMore(e.target.value)} className="field w-20" /><ActionButton disabled={!(n >= 1)} action={addProducts.bind(null, c.id, n)} label={`Add products for ${who}`}><Plus className="size-4" aria-hidden="true" />Add products</ActionButton></span>
        <span className="ml-auto flex">
          <ActionButton className="btn btn-quiet" label={`New code for ${who}`} confirm="The old code stops working, and the customer must sign in again with the new code." confirmLabel="Make New Code" action={renewCode.bind(null, c.id)}><KeyRound className="size-4" aria-hidden="true" />New code</ActionButton>
          <ActionButton className="btn btn-quiet" label={`${c.active ? "Block" : "Allow"} ${who}`} action={setPreviewActive.bind(null, c.id, !c.active)}>{c.active ? <Ban className="size-4" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}{c.active ? "Block" : "Allow again"}</ActionButton>
          <ActionButton className="btn btn-quiet size-11 !p-0" label={`Delete ${who}`} confirm="This customer, their code and their unlocked products will be deleted for good." action={deletePreviewCustomer.bind(null, c.id)}><Trash2 className="size-4" /></ActionButton></span>
      </div>
    </li>
  );
}
/** Ten digits without a country code are an Indian number. */
const intl = (n: string) => { const d = n.replace(/\D/g, "").replace(/^0+/, ""); return d.length === 10 ? `91${d}` : d; };
