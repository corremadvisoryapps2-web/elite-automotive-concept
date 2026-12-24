"use client";
import { SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { VehicleOption } from "@/lib/data";

export type FilterValues = Partial<Record<"q" | "category" | "sub" | "brand" | "model" | "year" | "fit" | "stock" | "new" | "sort", string>>;
type Cat = { name: string; slug: string; children: { name: string; slug: string }[] };

/** Every change updates the page address, so filtered results can be bookmarked and shared. */
export function Filters({ values, categories, vehicles, lockedCategory, hideNew, activeCount }: { values: FilterValues; categories: Cat[]; vehicles: VehicleOption[]; lockedCategory?: string; hideNew?: boolean; activeCount: number }) {
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const subs = categories.find((c) => c.slug === (lockedCategory ?? values.category))?.children ?? [];
  const brand = vehicles.find((v) => v.slug === values.brand);

  const apply = (change: FilterValues) => {
    const next = { ...values, ...change };
    const q = new URLSearchParams(Object.entries(next).filter((e): e is [string, string] => !!e[1]));
    start(() => router.push(`${path}${q.size ? `?${q}` : ""}`, { scroll: false }));
  };
  const select = (name: keyof FilterValues, label: string, options: [string, string][], empty: string, reset: FilterValues = {}, disabled = false) => (
    <div>
      <label htmlFor={`filter-${name}`} className="label">{label}</label>
      <select id={`filter-${name}`} className="field" value={values[name] ?? ""} disabled={disabled} onChange={(e) => apply({ ...reset, [name]: e.target.value })}>
        <option value="">{empty}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
  return (
    <div aria-busy={pending} className={pending ? "opacity-70" : ""}>
      <div className="flex gap-2">
        <form role="search" className="flex flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); apply({ q: String(new FormData(e.currentTarget).get("q")).trim() }); }}>
          <label htmlFor="filter-q" className="sr-only">Search products</label>
          <input key={values.q} id="filter-q" name="q" type="search" maxLength={100} defaultValue={values.q} placeholder="Product, car model or SKU" className="field" />
          <button className="btn btn-outline">Search</button>
        </form>
        <button type="button" aria-expanded={open} aria-controls="filter-panel" onClick={() => setOpen(!open)} className="btn btn-outline lg:hidden"><SlidersHorizontal className="size-4" aria-hidden="true" />Filters{activeCount > 0 && ` (${activeCount})`}</button>
      </div>
      <div id="filter-panel" className={`mt-4 grid gap-4 sm:grid-cols-2 lg:grid lg:grid-cols-4 ${open ? "" : "hidden"}`}>
        {!lockedCategory && select("category", "Category", categories.map((c) => [c.slug, c.name]), "All categories", { sub: "" })}
        {(!lockedCategory || subs.length > 0) && select("sub", "Subcategory", subs.map((c) => [c.slug, c.name]), subs.length ? "All subcategories" : "Choose a category first", {}, !subs.length)}
        {select("brand", "Car Brand", vehicles.map((v) => [v.slug, v.name]), "Any brand", { model: "", year: "" }, !vehicles.length)}
        {select("model", "Car Model", (brand?.models ?? []).map((m) => [m.slug, m.name]), brand ? "Any model" : "Choose a brand first", {}, !brand)}
        {select("year", "Manufacturing Year", (brand?.years ?? []).map((y) => [String(y), String(y)]), brand ? "Any year" : "Choose a brand first", {}, !brand)}
        {select("fit", "Compatibility", [["universal", "Universal"], ["specific", "Vehicle-specific"]], "Universal and specific")}
        {select("stock", "Availability", [["in", "In stock"], ["out", "Out of stock"]], "Any availability")}
        {!hideNew && (
          <div className="flex items-end"><label className="flex min-h-11 items-center gap-3 font-medium text-white"><input type="checkbox" className="size-5 accent-electric" checked={values.new === "1"} onChange={(e) => apply({ new: e.target.checked ? "1" : "" })} />New arrivals only</label></div>
        )}
      </div>
    </div>
  );
}

export function SortSelect({ values }: { values: FilterValues }) {
  const router = useRouter();
  const path = usePathname();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="text-sm whitespace-nowrap">Sort by</label>
      <select id="sort" className="field !w-auto text-sm" value={values.sort ?? "newest"} onChange={(e) => router.push(`${path}?${new URLSearchParams(Object.entries({ ...values, sort: e.target.value }).filter((x): x is [string, string] => !!x[1]))}`, { scroll: false })}>
        <option value="newest">Newest Arrivals</option><option value="popular">Most Popular</option><option value="rating">Highest Rated</option>
        <option value="name_asc">Product Name A–Z</option><option value="name_desc">Product Name Z–A</option>
      </select>
    </div>
  );
}
