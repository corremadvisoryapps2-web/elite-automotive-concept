"use client";
import { useState } from "react";
import type { Build } from "@/lib/data";
import { BuildCard } from "./garage";

export type ListedBuild = { build: Build; kinds: string[] };
const uniq = (list: string[]) => [...new Set(list.filter(Boolean))].sort((a, b) => a.localeCompare(b));
/** Customer cars with filters by brand, model and kind of part. A filter shows only when there is something to choose. */
export function GarageList({ list }: { list: ListedBuild[] }) {
  const [brand, setBrand] = useState(""), [model, setModel] = useState(""), [kind, setKind] = useState("");
  const brands = uniq(list.map((x) => x.build.brand)), models = uniq(list.filter((x) => !brand || x.build.brand === brand).map((x) => x.build.model)), kinds = uniq(list.flatMap((x) => x.kinds));
  const shown = list.filter((x) => (!brand || x.build.brand === brand) && (!model || x.build.model === model) && (!kind || x.kinds.includes(kind))), [lead, ...rest] = shown;
  const pick = (label: string, all: string, value: string, set: (v: string) => void, options: string[]) => options.length > 1 && <label className="block"><span className="label">{label}</span><select className="field" value={value} onChange={(e) => set(e.target.value)}><option value="">{all}</option>{options.map((o) => <option key={o}>{o}</option>)}</select></label>;
  return (
    <>
      {list.length > 1 && <div className="mb-10 grid gap-4 sm:grid-cols-3">{pick("Brand", "All brands", brand, (v) => { setBrand(v); setModel(""); }, brands)}{pick("Model", "All models", model, setModel, models)}{pick("Kind of upgrade", "All upgrades", kind, setKind, kinds)}</div>}
      <p role="status" className="sr-only">{shown.length} {shown.length === 1 ? "car" : "cars"}</p>
      {lead ? <BuildCard build={lead.build} large /> : <div><p className="text-lg">No car matches this choice yet.</p><button type="button" className="btn btn-outline mt-4" onClick={() => { setBrand(""); setModel(""); setKind(""); }}>Show All Cars</button></div>}
      {rest.length > 0 && <ul className="mt-16 grid gap-x-8 gap-y-16 lg:grid-cols-12">{rest.map(({ build: b }, i) => <li key={b.id} className={["lg:col-span-7", "lg:col-span-5 lg:pt-28", "lg:col-span-5", "lg:col-span-7 lg:pt-28"][i % 4]}><BuildCard build={b} /></li>)}</ul>}
    </>
  );
}
