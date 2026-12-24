"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { VehicleOption } from "@/lib/data";

export function VehicleFinder({ vehicles, categories, cta }: { vehicles: VehicleOption[]; categories: { name: string; slug: string }[]; cta: string }) {
  const router = useRouter();
  const [brand, setBrand] = useState("");
  const chosen = vehicles.find((v) => v.slug === brand);
  const box = (id: string, label: string, options: { value: string; label: string }[], empty: string, extra: React.SelectHTMLAttributes<HTMLSelectElement> = {}) => (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} name={id.replace("f-", "")} className="field" defaultValue={extra.value === undefined ? "" : undefined} {...extra}>
        <option value="">{empty}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
  return (
    <form action="/products" className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-5"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new URLSearchParams([...new FormData(e.currentTarget)].filter(([, v]) => v) as [string, string][]);
        router.push(`/products${q.size ? `?${q}` : ""}`);
      }}>
      {box("f-brand", "Car Brand", vehicles.map((v) => ({ value: v.slug, label: v.name })), "All brands", { value: brand, onChange: (e) => setBrand(e.target.value) })}
      <div key={`m${brand}`}>{box("f-model", "Car Model", (chosen?.models ?? []).map((m) => ({ value: m.slug, label: m.name })), chosen ? "All models" : "Choose a brand first", { disabled: !chosen })}</div>
      <div key={`y${brand}`}>{box("f-year", "Manufacturing Year", (chosen?.years ?? []).map((y) => ({ value: String(y), label: String(y) })), chosen ? "Any year" : "Choose a brand first", { disabled: !chosen })}</div>
      {box("f-category", "Product Category", categories.map((c) => ({ value: c.slug, label: c.name })), "All categories")}
      <button className="btn btn-primary min-h-11 sm:col-span-2 lg:col-span-1">{cta}</button>
    </form>
  );
}
