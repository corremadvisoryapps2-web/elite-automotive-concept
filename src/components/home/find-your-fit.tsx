"use client";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandOptions } from "@/components/site/brand-options";
import { ContactButton } from "@/components/site/contact";
import type { VehicleOption } from "@/lib/data";
import { emit } from "@/lib/track";

/** Chosen in place of a car. A dot can never be part of a brand's web address. */
const UNIVERSAL = "universal.fit";
type Cat = { name: string; slug: string; children: { name: string; slug: string }[] };

function Pick({ label, empty, value, onChange, disabled, children }: { label: string; empty: string; value: string; onChange: (v: string) => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <span className="relative block border-b-[3px] border-electric has-disabled:border-edge lg:inline-block lg:align-baseline">
      <select aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}
        className="w-full cursor-pointer appearance-none truncate bg-transparent pr-9 font-heading font-bold text-electric uppercase [field-sizing:content] disabled:cursor-default disabled:text-silver lg:max-w-[34rem]">
        <option value="">{empty}</option>{children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-0 size-7 -translate-y-1/2 text-electric" aria-hidden="true" />
    </span>
  );
}

/** "I drive a …, and I want …": the car finder, written as one sentence. */
export function FindYourFit({ vehicles, categories, label }: { vehicles: VehicleOption[]; categories: Cat[]; label: string }) {
  const router = useRouter();
  const [brand, setBrand] = useState(""), [model, setModel] = useState(""), [year, setYear] = useState(""), [cat, setCat] = useState("");
  const car = vehicles.find((v) => v.slug === brand);
  const go = (universal: boolean) => {
    const q = new URLSearchParams(), [category, sub] = cat.split("/");
    for (const [k, v] of Object.entries(universal ? { fit: "universal", category, sub } : { brand, model, year, category, sub })) if (v) q.set(k, v);
    emit("find_your_fit", universal ? { universal: true, category: cat } : { brand, category: cat });
    router.push(`/products${q.size ? `?${q}` : ""}`);
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); go(brand === UNIVERSAL); }}>
      <div className="grid gap-y-3 font-heading text-[2.1rem] leading-tight font-bold text-white uppercase sm:text-5xl lg:block lg:text-[clamp(2.75rem,4.3vw,4.25rem)] lg:leading-[1.35]">
        <span>{brand === UNIVERSAL ? "Show me " : "I drive a "}</span>
        <Pick label="Car brand" empty="Any car" value={brand} onChange={(v) => { setBrand(v); setModel(""); setYear(""); }}><option value={UNIVERSAL}>Universal fit items</option><BrandOptions vehicles={vehicles} /></Pick>{" "}
        {car && car.models.length > 0 && <><Pick label="Car model" empty="Any model" value={model} onChange={setModel}>{car.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</Pick>{" "}</>}
        {car && car.years.length > 0 && <><span>from </span><Pick label="Year" empty="Any year" value={year} onChange={setYear}>{car.years.map((y) => <option key={y}>{y}</option>)}</Pick>{" "}</>}
        <span>{brand === UNIVERSAL ? "from " : "and I want "}</span>
        <Pick label="Product category" empty={brand === UNIVERSAL ? "All categories" : "Everything"} value={cat} onChange={setCat}>
          {categories.map((c) => <optgroup key={c.slug} label={c.name}><option value={c.slug}>All {c.name}</option>{c.children.map((s) => <option key={s.slug} value={`${c.slug}/${s.slug}`}>{s.name}</option>)}</optgroup>)}
        </Pick>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-2 sm:flex sm:flex-row sm:gap-x-6 sm:flex-wrap sm:items-center lg:mt-10">
        <button className="btn btn-primary min-h-14 !px-2 text-sm whitespace-nowrap min-[23rem]:text-base sm:!px-8">{label}<ArrowRight className="size-5" aria-hidden="true" /></button>
        <button type="button" onClick={() => go(true)} className="btn btn-enquire min-h-14 !px-2 text-sm whitespace-nowrap min-[23rem]:text-base sm:!px-8">Universal Fit Items</button>
        <ContactButton className="col-span-2 min-h-11 justify-self-start text-left font-semibold text-white underline underline-offset-4 hover:text-electric">My car is not listed</ContactButton>
      </div>
    </form>
  );
}
