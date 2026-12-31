"use client";
import { Check, Copy, KeyRound, LogOut } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ContactOptions } from "@/components/site/contact";
import { COLOURS, viewsFor } from "@/lib/car-studio";
import type { PlannerPart } from "@/lib/data";
import { carName, type Car } from "@/lib/fit";
import { formatPrice } from "@/lib/format";
import type { PreviewState, Unlock } from "@/lib/preview-types";

type Reply = { ok: boolean; message: string; id?: string };
const ask = async (method: "GET" | "POST" | "PUT" | "DELETE", body?: unknown) => {
  try { const r = await fetch("/api/preview", { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined }), j = await r.json().catch(() => null); return { ok: r.ok && !!j, status: r.status, ...j } as Reply & { status: number; customer?: PreviewState | null }; }
  catch { return { ok: false, status: 0, message: "No connection. Please check your internet and try again." }; }
};
/** The signed-in customer of the paid car previews. */
export function usePreview(on: boolean) {
  const [customer, setCustomer] = useState<PreviewState | null>(null);
  useEffect(() => { if (!on) return; let live = true; ask("GET").then((r) => { if (live && r.ok) setCustomer(r.customer ?? null); }); return () => { live = false; }; }, [on]);
  const send = useCallback(async (method: "POST" | "PUT" | "DELETE", body?: unknown): Promise<Reply> => {
    const r = await ask(method, body);
    if (r.ok && r.customer !== undefined) setCustomer(r.customer);
    if (r.status === 401 && method === "PUT") setCustomer(null);
    return { ok: r.ok, message: r.message ?? (r.ok ? "" : "Something went wrong. Please try again."), id: r.id };
  }, []);
  return { customer, send };
}
type Send = ReturnType<typeof usePreview>["send"];
const products = (n: number) => `${n} ${n === 1 ? "product" : "products"}`, colourName = (key: string) => COLOURS.find((c) => c.key === key)?.name.toLowerCase() ?? key;

export function SignIn({ send, onDone }: { send: Send; onDone?: () => void }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const d = new FormData(e.currentTarget); setBusy(true); setError(""); const r = await send("POST", { email: d.get("email"), code: d.get("code") }); setBusy(false); if (r.ok) onDone?.(); else setError(r.message); }}>
      <div><label htmlFor="pv-email" className="label">Your email</label><input id="pv-email" name="email" type="email" required maxLength={254} autoComplete="email" className="field" /></div>
      <div><label htmlFor="pv-code" className="label">Access code</label><input id="pv-code" name="code" required maxLength={20} autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} placeholder="ABCD-2345" className="field uppercase" /></div>
      {error && <p role="alert" className="border-l-4 border-racing pl-4 text-white">{error}</p>}
      <button disabled={busy} className="btn btn-primary min-h-13 w-full text-base">{busy ? "Checking…" : "Open My Previews"}</button>
      <p className="text-xs leading-relaxed">We keep you signed in on this device with a cookie. <Link href="/privacy-policy" target="_blank" className="text-electric underline underline-offset-4">Privacy Policy</Link></p>
    </form>
  );
}

/** Who is signed in, how many products are left, and the products that are unlocked. */
export function PreviewBar({ customer, send, onOpen, onSignIn, active }: { customer: PreviewState | null; send: Send; onOpen: (u: Unlock) => void; onSignIn: () => void; active?: string }) {
  if (!customer) return <button type="button" onClick={onSignIn} className="inline-flex min-h-11 items-center gap-2 font-semibold text-electric underline underline-offset-4"><KeyRound className="size-4" aria-hidden="true" />I have an access code</button>;
  return (
    <section aria-label="Your car previews" className="border border-electric/60 bg-graphite p-4">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-heading text-xl font-semibold text-white">{customer.left ? `You can unlock ${customer.unlocks.length ? products(customer.left).replace(" ", " more ") : products(customer.left)}` : "All your products are unlocked"}</p><p className="truncate text-sm">{customer.email}</p></div>
        <button type="button" onClick={() => send("DELETE")} className="btn btn-quiet -mt-1 -mr-2 shrink-0 !px-2 text-sm"><LogOut className="size-4" aria-hidden="true" />Sign out</button></div>
      {customer.unlocks.length > 0 && <ul className="mt-3 max-h-60 divide-y divide-carbon overflow-y-auto border-t border-carbon">{customer.unlocks.map((u) => <li key={u.id}><button type="button" aria-pressed={u.id === active} onClick={() => onOpen(u)} className="group flex min-h-13 w-full items-center justify-between gap-3 py-2 text-left"><span className="min-w-0"><span className={`block leading-tight font-semibold group-hover:text-electric ${u.id === active ? "text-electric" : "text-white"}`}>{u.product_name}</span><span className="text-sm">{u.car}, {colourName(u.colour)}</span></span><span className="shrink-0 text-sm font-semibold text-electric">View</span></button></li>)}</ul>}
    </section>
  );
}

/** Opens when a visitor wants to see a product on their car: how to pay, sign in, or use one of their products. */
export function PreviewOffer({ part, car, colour, price, customer, send, onUnlocked }: { part: PlannerPart; car: Car; colour: string; price: number | null; customer: PreviewState | null; send: Send; onUnlocked: (id: string) => void }) {
  const [signIn, setSignIn] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(""), [copied, setCopied] = useState(false);
  const paint = colourName(colour), mine = `${carName({ ...car, variant: "" })}`, inside = viewsFor(part.category, part.name)[0] === "inside", cost = price ? formatPrice(price) : "";
  const message = `Hello Elite Automotive Concepts, I want to see a product on my own car.\n\nProduct: ${part.name}\nMy car: ${carName(car)}${car.fuel ? `, ${car.fuel}` : ""}, ${paint}\nMy email: ${customer?.email ?? ""}\n\nPlease tell me how to pay${cost ? ` ${cost}` : ""}.`;
  const get = inside ? ["The inside of your car with this product", "Compare before and after"] : ["Front, side and rear view", "Turn the car and compare before and after"];
  if (customer && customer.left > 0) return (
    <>
      <dl className="divide-y divide-carbon border-y border-carbon">{[["Product", part.name], ["Car", mine], ["Colour", paint]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt>{k}</dt><dd className="text-right font-semibold text-white capitalize">{v}</dd></div>)}</dl>
      <p className="mt-4 leading-relaxed">This uses 1 of your {products(customer.left)}. Please check the car and colour first, because you cannot change them afterwards. You can open this preview again at any time.</p>
      {error && <p role="alert" className="mt-4 border-l-4 border-racing pl-4 text-white">{error}</p>}
      <button type="button" disabled={busy} onClick={async () => { setBusy(true); setError(""); const r = await send("PUT", { brand: car.brand, model: car.model, year: car.year, fuel: car.fuel ?? "", colour, product: part.id }); setBusy(false); if (r.ok && r.id) onUnlocked(r.id); else setError(r.message); }} className="btn btn-primary mt-5 min-h-14 w-full text-lg">{busy ? "Opening…" : "Show It on My Car"}</button>
    </>
  );
  if (signIn && !customer) return <><SignIn send={send} /><button type="button" onClick={() => setSignIn(false)} className="mt-3 min-h-11 font-semibold text-electric underline underline-offset-4">I do not have a code yet</button></>;
  return (
    <div className="grid gap-x-8 md:grid-cols-2"><div>
      <p className="text-lg leading-relaxed text-white">{customer ? "You have seen all your products. Unlock one more and see it on your car too." : `Why guess? See the ${part.name} on your own ${mine} in ${paint} before you buy it.`}</p>
      <figure className="mt-4"><div className="grid grid-cols-2 gap-1">{[["before", "Before"], ["after", "After"]].map(([k, l]) => <div key={k} className="relative"><img src={`/planner/example-${k}.webp`} width={900} height={600} loading="lazy" alt={k === "before" ? "Example: a blue Honda City 2018" : "Example: the same car with a splitter and side skirts in black and red"} className="w-full" /><span className="absolute top-2 left-2 bg-midnight/80 px-2 py-0.5 text-xs font-semibold text-white">{l}</span></div>)}</div><figcaption className="mt-1.5 text-xs">Example made by AI: Honda City 2018 with our Front Splitter and Side Skirt Set, Black and Red</figcaption></figure>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-carbon py-4"><ul className="space-y-1.5">{get.map((x) => <li key={x} className="flex gap-2 text-white"><Check className="mt-0.5 size-4 shrink-0 text-electric" aria-hidden="true" />{x}</li>)}</ul>{cost && <p className="font-heading text-4xl leading-none font-bold text-white">{cost}<span className="ml-2 font-sans text-sm font-normal text-silver">for 1 product</span></p>}</div>
      </div><div>
      <h3 className="mt-5 font-heading text-xl font-semibold md:mt-0">How to unlock it</h3>
      <ol className="mt-2 list-decimal space-y-1 pl-5 leading-relaxed"><li>Message or call us, and share your email address.</li><li>Pay our team{cost && ` ${cost}`}. We send you {customer ? "a confirmation" : "an access code"}.</li><li>{customer ? "Open this page again and choose your product." : "Come back here, enter the code and see your car."}</li></ol>
      <div className="mt-5"><ContactOptions message={message} /></div>
      <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(message); setCopied(true); } catch { /* not allowed on this device */ } }} className="btn btn-quiet mt-2 w-full"><Copy className="size-4" aria-hidden="true" />{copied ? "Copied. Paste it in Instagram" : "Copy my car and product for Instagram"}</button>
      {!customer && <button type="button" onClick={() => setSignIn(true)} className="btn btn-outline mt-2 min-h-12 w-full"><KeyRound className="size-4" aria-hidden="true" />I have an access code</button>}
      <p className="mt-4 text-xs leading-relaxed">AI makes the pictures. They give you a good idea, but the real size, colour and fit can differ. Choosing parts and asking for a quotation stay free.</p>
    </div></div>
  );
}
