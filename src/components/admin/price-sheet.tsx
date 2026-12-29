"use client";
import { useEffect, useState } from "react";
import { setPrices } from "@/lib/actions/products";
import { useAction } from "./ui";

export type PriceRow = { id: string; name: string; sku: string; category: string; price: string; sale_price: string; price_is_from: boolean; installation_cost: string; fitting_price: string; show_price: boolean };
const digits = (s: string) => s.replace(/[^\d.]/g, "");

/** Every product on one page, so all prices can be filled in at once. */
export function PriceSheet({ rows }: { rows: PriceRow[] }) {
  const { act, pending } = useAction();
  const [list, setList] = useState(rows), [saved, setSaved] = useState(rows), [only, setOnly] = useState(true), [q, setQ] = useState(""), [error, setError] = useState("");
  const changed = list.filter((r) => { const s = saved.find((x) => x.id === r.id)!; return (Object.keys(r) as (keyof PriceRow)[]).some((k) => r[k] !== s[k]); });
  // Decided from the saved values, so a row does not vanish while its price is being typed.
  const shown = list.filter((r) => (!only || !saved.find((x) => x.id === r.id)!.price) && q.toLowerCase().split(/\s+/).every((w) => `${r.name} ${r.sku} ${r.category}`.toLowerCase().includes(w)));
  const patch = (id: string, x: Partial<PriceRow>) => setList(list.map((r) => (r.id === id ? { ...r, ...x } : r)));
  useEffect(() => {
    if (!changed.length) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn); return () => removeEventListener("beforeunload", warn);
  }, [changed.length]);
  const save = () => { setError(""); act(() => setPrices(changed.map(({ id, price, sale_price, price_is_from, installation_cost, fitting_price, show_price }) => ({ id, price, sale_price, price_is_from, installation_cost, fitting_price, show_price }))), (r) => { if (r.ok) setSaved(list); else setError(r.message); }); };
  const input = (r: PriceRow, k: "price" | "sale_price", label: string) => <label className="block"><span className="mb-1 block text-xs">{label}</span><input className="field" inputMode="decimal" autoComplete="off" maxLength={11} aria-label={`${label}: ${r.name}`} value={r[k]} disabled={k === "sale_price" && !r.price} onChange={(e) => { const v = digits(e.target.value); patch(r.id, k === "price" ? { price: v, sale_price: v ? r.sale_price : "", show_price: v ? r.show_price || !r.price : false } : { sale_price: v }); }} /></label>;
  return (
    <div className="pb-28">
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-3"><input type="search" aria-label="Search products" placeholder="Name or category" className="field sm:!w-64" value={q} onChange={(e) => setQ(e.target.value)} /><label className="flex min-h-10 items-center gap-2 text-white"><input type="checkbox" className="size-5 accent-electric" checked={only} onChange={(e) => setOnly(e.target.checked)} />Only products without a price</label><p className="text-sm">{shown.length} {shown.length === 1 ? "product" : "products"}</p></div>
      <ul className="space-y-2">{shown.map((r) => (
        <li key={r.id} className="card grid grid-cols-2 items-end gap-3 p-3 lg:grid-cols-[1fr_7rem_7rem_7rem_10rem_auto]">
          <div className="col-span-2 self-center lg:col-span-1"><p className="font-medium text-white">{r.name}</p><p className="text-sm">{r.category}{r.price && !r.show_price && <span className="text-limited">, price hidden</span>}</p></div>
          {input(r, "price", "Price ₹")}{input(r, "sale_price", "Discounted ₹")}
          <label className="col-span-2 block sm:col-span-1"><span className="mb-1 block text-xs">Fitting ₹</span><input className="field" inputMode="decimal" maxLength={11} aria-label={`Fitting ₹: ${r.name}`} placeholder="Optional" value={r.fitting_price} onChange={(e) => patch(r.id, { fitting_price: digits(e.target.value) })} /></label>
          <label className="col-span-2 block sm:col-span-1"><span className="mb-1 block text-xs">Fitting note</span><input className="field" maxLength={120} aria-label={`Fitting note: ${r.name}`} placeholder="Optional" value={r.installation_cost} onChange={(e) => patch(r.id, { installation_cost: e.target.value })} /></label>
          <label className="flex min-h-11 items-center gap-2 text-sm text-white"><input type="checkbox" className="size-5 accent-electric" checked={r.price_is_from} onChange={(e) => patch(r.id, { price_is_from: e.target.checked })} />Starting price</label>
        </li>))}</ul>
      {!shown.length && <p className="card p-6">Nothing to show. {only && "Every product here has a price."}</p>}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-carbon bg-graphite px-4 py-3 lg:left-60"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-3">{error ? <p role="alert" className="mr-auto text-sm text-danger-text">{error}</p> : <p className="mr-auto text-sm">{changed.length ? `${changed.length} changed` : "No changes yet"}</p>}<button type="button" className="btn btn-primary" disabled={pending || !changed.length} onClick={save}>{pending ? "Saving…" : "Save Prices"}</button></div></div>
    </div>
  );
}
