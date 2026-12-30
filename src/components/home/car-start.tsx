"use client";
import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BrandOptions } from "@/components/site/brand-options";
import { CarSearch } from "@/components/site/car-search";
import { ContactButton } from "@/components/site/contact";
import { COLOURS } from "@/lib/car-studio";
import type { VehicleOption } from "@/lib/data";
import { FUELS, YEARS } from "@/lib/fit";
import { emit } from "@/lib/track";

function Pick({ label, empty, value, onChange, disabled, children }: { label: string; empty?: string; value: string; onChange: (v: string) => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <span className="relative block border-b-[3px] border-electric has-disabled:border-edge lg:inline-block lg:align-baseline">
      <select aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}
        className="pick w-full cursor-pointer truncate bg-transparent pr-9 font-heading font-bold text-electric uppercase [field-sizing:content] disabled:cursor-default disabled:text-silver lg:max-w-[34rem]">
        {empty && <option value="">{empty}</option>}{children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-0 size-7 -translate-y-1/2 text-electric" aria-hidden="true" />
    </span>
  );
}

/** "I drive a …, in …": the first step of Build Your Car, written as one sentence. The next step opens with this car. */
export function CarStart({ heading, vehicles, label }: { heading: string; vehicles: VehicleOption[]; label: string }) {
  const router = useRouter();
  const show = useRef<HTMLButtonElement>(null);
  const [brand, setBrand] = useState(""), [model, setModel] = useState(""), [year, setYear] = useState(""), [colour, setColour] = useState<string>("white"), [fuel, setFuel] = useState("");
  const car = vehicles.find((v) => v.slug === brand);
  const go = () => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ brand, model, year, colour, fuel })) if (v) q.set(k, v);
    emit("find_your_fit", { brand, model });
    router.push(`/build-your-car${brand ? `?${q}` : ""}`);
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); go(); }}>
      <div className="mb-6 grid items-center gap-x-10 gap-y-5 lg:mb-8 lg:grid-cols-[1fr_24rem]">
        <h2 id="finder" className="font-heading text-2xl font-semibold text-silver uppercase lg:text-3xl">{heading}</h2>
        <CarSearch vehicles={vehicles} onPick={(c) => { setBrand(c.brand); setModel(c.model); setYear(""); show.current?.focus({ preventScroll: true }); }} />
      </div>
      <div className="grid gap-y-3 font-heading text-[2.1rem] leading-tight font-bold text-white uppercase sm:text-5xl lg:block lg:text-[clamp(2.75rem,4.3vw,4.25rem)] lg:leading-[1.35]">
        <span>I drive a </span>
        <Pick label="Car brand" empty="Choose brand" value={brand} onChange={(v) => { setBrand(v); setModel(""); setYear(""); }}><BrandOptions vehicles={vehicles} /></Pick>{" "}
        {car && <><Pick label="Car model" empty="Choose model" value={model} onChange={setModel}>{car.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</Pick>{" "}
          <span>from </span><Pick label="Year" empty="Any year" value={year} onChange={setYear}>{YEARS().map((y) => <option key={y}>{y}</option>)}</Pick>{" "}</>}
        <span>in </span>
        <Pick label="Car colour" value={colour} onChange={setColour}>{COLOURS.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</Pick>
        {car && <>{" "}<span>running on </span><Pick label="Fuel" empty="Any fuel" value={fuel} onChange={setFuel}>{FUELS.map((x) => <option key={x}>{x}</option>)}</Pick></>}
      </div>
      <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-2 sm:flex sm:flex-row sm:gap-x-6 sm:flex-wrap sm:items-center lg:mt-10">
        <button ref={show} className="btn btn-primary min-h-14 !px-2 text-sm whitespace-nowrap min-[23rem]:text-base sm:!px-8">{label}<ArrowRight className="size-5" aria-hidden="true" /></button>
        <Link href="/products?fit=universal" className="btn btn-enquire min-h-14 !px-2 text-sm whitespace-nowrap min-[23rem]:text-base sm:!px-8">Universal Fit Items</Link>
        <ContactButton className="col-span-2 min-h-11 justify-self-start text-left font-semibold text-white underline underline-offset-4 hover:text-electric">My car is not listed</ContactButton>
      </div>
    </form>
  );
}
