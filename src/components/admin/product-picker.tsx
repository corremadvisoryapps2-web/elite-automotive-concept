"use client";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useState } from "react";

export type Choice = { id: string; name: string };
/** Finds products by name and keeps them in order. Sends their ids with the form as `product_ids`. */
export function ProductPicker({ id, label, products, initial }: { id: string; label: string; products: Choice[]; initial?: string[] }) {
  const [list, setList] = useState(initial?.filter((x) => products.some((p) => p.id === x)) ?? []), [q, setQ] = useState("");
  const hits = q.trim().length < 2 ? [] : products.filter((p) => !list.includes(p.id) && q.toLowerCase().trim().split(/\s+/).every((w) => p.name.toLowerCase().includes(w))).slice(0, 8);
  const move = (i: number, by: number) => { const next = [...list]; [next[i], next[i + by]] = [next[i + by], next[i]]; setList(next); };
  const button = "btn btn-quiet size-10 min-h-10 !p-0";
  return (
    <div><input type="hidden" name="product_ids" value={JSON.stringify(list)} /><label className="label" htmlFor={id}>{label}</label>
      {list.length > 0 && <ul className="mb-2 max-h-72 space-y-1 overflow-y-auto">{list.map((x, i) => { const name = products.find((p) => p.id === x)!.name; return (
        <li key={x} className="flex items-center gap-1 rounded bg-midnight pl-3 text-sm text-white"><span className="min-w-0 flex-1">{name}</span>
          <button type="button" className={button} disabled={i === 0} aria-label={`Move ${name} up`} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></button><button type="button" className={button} disabled={i === list.length - 1} aria-label={`Move ${name} down`} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></button>
          <button type="button" className={button} aria-label={`Remove ${name}`} onClick={() => setList(list.filter((y) => y !== x))}><Trash2 className="size-4" /></button></li>); })}</ul>}
      <input id={id} className="field" value={q} placeholder="Type a product name" autoComplete="off" onChange={(e) => setQ(e.target.value)} />
      {hits.length > 0 && <ul className="mt-1 rounded border border-carbon bg-midnight">{hits.map((p) => <li key={p.id}><button type="button" className="min-h-10 w-full px-3 text-left text-sm text-white hover:text-electric" onClick={() => { setList([...list, p.id]); setQ(""); }}>{p.name}</button></li>)}</ul>}
    </div>
  );
}
