"use client";
import { CarFront, Check, CircleHelp, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { VehicleOption } from "@/lib/data";
import { carName, fitOf, YEARS, type FitRule } from "@/lib/fit";
import { saveMyCar, useMyCar } from "@/lib/my-car";
import { emit } from "@/lib/track";
import { BrandOptions } from "./brand-options";

/** Compares the visitor's car with this product's own compatibility list. The car is remembered on the device and goes into the enquiry. */
export function FitChecker({ universal, rules, id }: { universal: boolean; rules: FitRule[]; id: string }) {
  const car = useMyCar(), [cars, setCars] = useState<VehicleOption[] | null>(null), [open, setOpen] = useState(false), [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState({ brand: "", model: "", year: "", variant: "" }), make = cars?.find((v) => v.slug === draft.brand);
  const edit = async () => {
    setOpen(true); setFailed(false); setDraft({ brand: car?.brand ?? "", model: car?.model ?? "", year: String(car?.year ?? ""), variant: car?.variant ?? "" });
    if (!cars) try { const r = await fetch("/api/cars"); if (!r.ok) throw new Error(); setCars(await r.json()); } catch { setFailed(true); }
  };
  const save = (e: React.FormEvent) => {
    e.preventDefault(); const m = make?.models.find((x) => x.slug === draft.model); if (!make || !m) return;
    saveMyCar({ brand: make.slug, brandName: make.name, model: m.slug, modelName: m.name, year: Number(draft.year) || null, variant: draft.variant.trim() }); setOpen(false); emit("fit_check", { brand: make.slug, model: m.slug });
  };
  const result = car && fitOf({ universal, rules }, car), name = car ? carName(car) : "";
  const [Icon, tone, words] = !result ? [CarFront, "text-electric", ""] : result.fit === "listed" ? [Check, "text-in-stock", `Listed for your ${name}.`] : result.fit === "year" ? [Check, "text-in-stock", `Listed for the ${car.brandName} ${car.modelName}. We confirm your year and variant.`] : result.fit === "universal" ? [CircleHelp, "text-electric", `Universal part. We confirm the fit for your ${name}.`] : [X, "text-danger-text", `Not listed for your ${name}.${result.note ? ` ${result.note}.` : ""} Please ask us before you order.`];
  return (
    <div className="my-5 border border-carbon bg-graphite p-4 sm:p-5">
      {result && !open ? <div role="status" className="flex items-start gap-3"><Icon className={`mt-0.5 size-5 shrink-0 ${tone}`} aria-hidden="true" /><div className="min-w-0"><p className="text-white">{words}{result.note && result.fit !== "no" && ` ${result.note}.`}</p><div className="mt-1 flex flex-wrap gap-x-5"><button type="button" onClick={edit} className="min-h-11 font-semibold text-electric underline underline-offset-4">Change car</button>{result.fit !== "no" && <Link href={`/build-your-car?brand=${car.brand}&model=${car.model}${car.year ? `&year=${car.year}` : ""}${car.variant ? `&variant=${encodeURIComponent(car.variant)}` : ""}&parts=${id.slice(0, 8)}`} className="inline-flex min-h-11 items-center font-semibold text-electric underline underline-offset-4">Add to my build</Link>}</div></div></div>
        : !open ? <button type="button" onClick={edit} className="flex min-h-11 w-full items-center gap-3 text-left font-semibold text-white hover:text-electric"><CarFront className="size-5 shrink-0 text-electric" aria-hidden="true" />Does it fit my car?</button>
        : failed ? <p role="alert">The car list could not be loaded. <button type="button" onClick={edit} className="font-semibold text-electric underline underline-offset-4">Try again</button></p>
        : !cars ? <p role="status">Loading cars…</p>
        : <form onSubmit={save} className="grid grid-cols-2 gap-3"><p className="col-span-2 font-semibold text-white">Choose your car</p>
          <select aria-label="Car brand" value={draft.brand} onChange={(e) => setDraft({ ...draft, brand: e.target.value, model: "" })} className="field"><option value="">Brand</option><BrandOptions vehicles={cars} /></select>
          <select aria-label="Car model" value={draft.model} disabled={!make} onChange={(e) => setDraft({ ...draft, model: e.target.value })} className="field"><option value="">Model</option>{make?.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select>
          <select aria-label="Year" value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} className="field"><option value="">Year</option>{YEARS().map((y) => <option key={y}>{y}</option>)}</select>
          <input aria-label="Variant" placeholder="Variant (optional)" maxLength={40} autoComplete="off" value={draft.variant} onChange={(e) => setDraft({ ...draft, variant: e.target.value })} className="field" />
          <button disabled={!draft.model} className="btn btn-primary">Check Fit</button><button type="button" onClick={() => setOpen(false)} className="btn btn-quiet">Cancel</button></form>}
    </div>
  );
}
