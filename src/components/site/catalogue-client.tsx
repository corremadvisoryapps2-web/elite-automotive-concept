"use client";
import { ArrowUp, ChevronDown, LoaderCircle, Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useOptimistic, useRef, useState, useTransition, type ReactNode } from "react";
import type { VehicleOption } from "@/lib/data";
import { BrandOptions } from "./brand-options";
import { CarSearch } from "./car-search";
import { ContactButton } from "./contact";

export type FilterValues = Partial<Record<"q" | "category" | "sub" | "brand" | "model" | "year" | "fit" | "stock" | "new" | "sort", string>>;
type Cat = { name: string; slug: string; count: number | null; children: { name: string; slug: string; count: number | null }[] };
type Props = {
  values: FilterValues; categories: Cat[]; vehicles: VehicleOption[]; lockedCategory?: string; hideNew?: boolean;
  total: number; shown: number; step: number; page: number; children: ReactNode;
};
const SORTS = [["recommended", "Our Picks"], ["newest", "Newest"], ["popular", "Most Popular"], ["rating", "Highest Rated"], ["name_asc", "Name A–Z"], ["name_desc", "Name Z–A"]] as const;
const things = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;

/** Filters, sorting and "show more" around the product grid. The page address always matches what is on screen, so results can be shared and the Back button works. */
export function Catalogue({ values: loaded, categories, vehicles, lockedCategory, hideNew, total, shown, step, page, children }: Props) {
  const router = useRouter();
  const path = usePathname();
  const [filtering, startFilter] = useTransition();
  const [loading, startMore] = useTransition();
  const [values, choose] = useOptimistic(loaded);   // a choice shows at once, before its results arrive
  const [sheet, setSheet] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const before = useRef<number | null>(null);   // how many products were on screen when "show more" was pressed

  const toResults = (behavior: ScrollBehavior) => results.current?.scrollIntoView({ block: "start", behavior });
  const usual = hideNew ? "newest" : "recommended";
  const href = (v: FilterValues, n = 1) => {
    const q = new URLSearchParams(Object.entries(v).filter((e): e is [string, string] => !!e[1] && !(e[0] === "sort" && e[1] === usual)));
    if (n > 1) q.set("page", String(n));
    return `${path}${q.size ? `?${q}` : ""}`;
  };
  const apply = (change: FilterValues) => startFilter(() => { const next = { ...values, ...change }; choose(next); router.push(href(next), { scroll: false }); });
  const clear = () => apply({ q: "", category: "", sub: "", brand: "", model: "", year: "", fit: "", stock: "", new: "" });

  // New filters show their results from the first product, wherever the visitor had scrolled to.
  const key = JSON.stringify(loaded);
  const lastKey = useRef(key);
  useEffect(() => {
    if (lastKey.current === key) return;
    lastKey.current = key;
    const el = results.current;
    if (el && el.getBoundingClientRect().top < 0) toResults("instant");
  }, [key]);
  // After "show more" the page stays still, and keyboard users continue from the first new product.
  useEffect(() => {
    if (before.current === null || shown <= before.current) return;
    results.current?.querySelectorAll<HTMLElement>("article a")[before.current]?.focus({ preventScroll: true });
    before.current = null;
  }, [shown]);

  const brand = vehicles.find((v) => v.slug === values.brand);
  const cat = categories.find((c) => c.slug === values.category);
  const tags = ([
    [values.q && `“${values.q}”`, { q: "" }],
    [cat?.name, { category: "", sub: "" }],
    [categories.flatMap((c) => c.children).find((s) => s.slug === values.sub)?.name, { sub: "" }],
    [brand?.name, { brand: "", model: "", year: "" }],
    [brand?.models.find((m) => m.slug === values.model)?.name, { model: "" }],
    [brand && values.year, { year: "" }],
    [values.fit === "universal" ? "Universal fit" : values.fit === "specific" ? "Vehicle-specific" : "", { fit: "" }],
    [values.stock === "in" ? "In stock" : values.stock === "out" ? "Out of stock" : "", { stock: "" }],
    [!hideNew && values.new === "1" ? "New arrivals" : "", { new: "" }],
  ] as [string | undefined, FilterValues][]).filter((t): t is [string, FilterValues] => !!t[0]);
  const count = tags.length - (values.q ? 1 : 0);
  const fields = <Fields values={values} apply={apply} categories={lockedCategory ? [] : categories} vehicles={vehicles} hideNew={hideNew} />;

  return (
    <div className="wrap pb-20 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-12">
      <aside aria-label="Filters" className="hidden lg:block">
        <div className="sticky top-20 -ml-1 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain py-1 pr-3 pb-10 pl-1 [scrollbar-width:thin]">{fields}</div>
      </aside>

      <div ref={results} className="min-w-0 scroll-mt-20 lg:scroll-mt-24">
        <form role="search" className="relative" onSubmit={(e) => { e.preventDefault(); apply({ q: String(new FormData(e.currentTarget).get("q")).trim() }); }}>
          <label htmlFor="filter-q" className="sr-only">Search products</label>
          <input key={values.q} id="filter-q" name="q" type="search" maxLength={100} defaultValue={values.q} placeholder="Product, car model or SKU" className="field min-h-13 pr-14 pl-4" />
          <button aria-label="Search" className="absolute inset-y-0 right-0 grid w-13 place-items-center text-white hover:text-electric"><Search className="size-5" aria-hidden="true" /></button>
        </form>

        {/* Stays in reach on phones, where the filters are not on screen. */}
        <div className="sticky top-18 z-20 -mx-5 mt-3 flex items-center gap-3 bg-midnight px-5 py-3 sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:mt-4 lg:px-0">
          <button type="button" onClick={() => setSheet(true)} aria-haspopup="dialog" className="btn btn-outline flex-1 sm:flex-none lg:hidden">
            <SlidersHorizontal className="size-4" aria-hidden="true" />Filters{count > 0 && <span className="grid size-5 place-items-center rounded-full bg-electric text-xs font-bold text-midnight">{count}</span>}
          </button>
          <p role="status" className="hidden flex-1 text-sm sm:block">{filtering ? "Updating…" : things(total)}</p>
          <div className="relative flex-1 sm:flex-none">
            <label htmlFor="sort" className="sr-only">Sort by</label>
            <select id="sort" className="field appearance-none pr-10 lg:text-sm sm:!w-48" value={values.sort ?? usual} onChange={(e) => apply({ sort: e.target.value })}>
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute top-3.5 right-3 size-4 text-white" aria-hidden="true" />
          </div>
        </div>

        {tags.length > 0 && (
          <ul aria-label="Selected filters" className="mb-5 flex flex-wrap items-center gap-2">
            {tags.map(([label, off]) => (
              <li key={label}><button type="button" onClick={() => apply(off)} aria-label={`Remove filter: ${label}`} className="inline-flex min-h-11 items-center gap-2 bg-carbon px-3.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-midnight lg:min-h-9">{label}<X className="size-4" aria-hidden="true" /></button></li>
            ))}
            <li><button type="button" onClick={clear} className="min-h-11 px-2 text-sm text-electric underline underline-offset-4 hover:text-white lg:min-h-9">Clear all</button></li>
          </ul>
        )}

        <div aria-busy={filtering} className={`transition-opacity duration-200 ${filtering ? "pointer-events-none opacity-40" : ""}`}>
          <p className="mb-4 text-sm sm:hidden">{things(total)}</p>
          {children}
        </div>

        {total > 0 && (
          <div className="mt-14 flex flex-col items-center gap-5 border-t border-carbon pt-10 text-center">
            <p className="text-sm" role="status">{shown < total ? `Showing ${shown} of ${total} products` : `You have seen ${total === 1 ? "the only product" : `all ${total} products`}`}</p>
            {total > step && <div className="h-1 w-56 bg-carbon" aria-hidden="true"><div className="h-full bg-electric transition-[width] duration-500" style={{ width: `${(shown / total) * 100}%` }} /></div>}
            {shown < total ? (
              <Link href={href(values, page + 1)} prefetch={false} scroll={false} replace rel="next" aria-disabled={loading}
                className={`btn min-h-14 w-full bg-white text-base text-midnight hover:bg-electric sm:w-72 ${loading ? "pointer-events-none" : ""}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  if (loading) return;
                  before.current = shown;
                  startMore(() => router.replace(href(values, page + 1), { scroll: false }));
                }}>
                {loading ? <><LoaderCircle className="size-5 animate-spin" aria-hidden="true" />Loading…</> : `Show ${Math.min(step, total - shown)} more`}
              </Link>
            ) : (
              <div className="flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
                <ContactButton className="btn btn-primary w-full sm:w-auto">Can&apos;t find your part? Ask us</ContactButton>
                {total > 8 && <button type="button" className="btn btn-outline w-full sm:w-auto" onClick={() => toResults("smooth")}><ArrowUp className="size-4" aria-hidden="true" />Back to top</button>}
              </div>
            )}
          </div>
        )}
      </div>

      <Sheet open={sheet} onClose={() => setSheet(false)} footer={<>
        {count > 0 && <button type="button" onClick={clear} className="btn btn-outline min-h-13">Clear all</button>}
        <button type="button" onClick={() => setSheet(false)} className="btn btn-primary min-h-13 flex-1 text-base">{filtering ? "Updating…" : total ? `Show ${things(total)}` : "No products match"}</button>
      </>}>{fields}</Sheet>
    </div>
  );
}

/** Slides up from the bottom of a phone. Built on the browser's dialog, so Escape closes it and focus stays inside. */
function Sheet({ open, onClose, footer, children }: { open: boolean; onClose: () => void; footer: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current, wide = matchMedia("(min-width: 64rem)");
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    const leave = () => wide.matches && d.close();   // the side panel takes over on wide screens
    wide.addEventListener("change", leave);
    return () => wide.removeEventListener("change", leave);
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label="Filters" className="mx-0 mt-auto mb-0 max-h-[88dvh] w-full max-w-none border-t border-edge bg-graphite p-0 text-silver">
      {open && (
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-center justify-between border-b border-carbon py-2 pr-2 pl-5">
            <h2 className="font-heading text-2xl font-bold">Filters</h2>
            <button type="button" onClick={onClose} className="btn btn-quiet size-11 !p-0" aria-label="Close filters"><X className="size-5" /></button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6">{children}</div>
          <div className="flex gap-3 border-t border-carbon px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>
        </div>
      )}
    </dialog>
  );
}

function Fields({ values, apply, categories, vehicles, hideNew }: { values: FilterValues; apply: (v: FilterValues) => void; categories: Cat[]; vehicles: VehicleOption[]; hideNew?: boolean }) {
  const id = useId();
  const brand = vehicles.find((v) => v.slug === values.brand);
  const select = (name: "brand" | "model" | "year", label: string, empty: string, options: ReactNode, reset: FilterValues = {}) => (
    <div className="relative">
      <label htmlFor={id + name} className="sr-only">{label}</label>
      <select id={id + name} className="field appearance-none truncate pr-9 lg:text-sm" value={values[name] ?? ""} onChange={(e) => apply({ ...reset, [name]: e.target.value })}>
        <option value="">{empty}</option>{options}
      </select>
      <ChevronDown className="pointer-events-none absolute top-3.5 right-3 size-4 text-white" aria-hidden="true" />
    </div>
  );
  const option = (label: string, on: boolean, change: FilterValues, n: number | null = null, sub = false) => (
    <button type="button" aria-pressed={on} onClick={() => apply(change)} className={`flex min-h-11 w-full items-center justify-between gap-3 border-l-2 text-left text-sm transition-colors hover:text-electric lg:min-h-9 ${sub ? "pl-6" : "pl-3"} ${on ? "border-electric font-semibold text-white" : "border-carbon"}`}>
      {label}{n !== null && <span className="text-xs font-normal text-silver tabular-nums">{n}</span>}
    </button>
  );
  const check = (label: string, on: boolean, change: FilterValues) => (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm hover:text-white lg:min-h-9"><input type="checkbox" className="size-5 shrink-0 accent-electric" checked={on} onChange={() => apply(change)} />{label}</label>
  );
  const heading = "mb-3 font-heading text-xl font-bold text-white";
  return (
    <div className="space-y-8">
      {vehicles.length > 0 && (
        <fieldset><legend className={heading}>Your Car</legend>
          <div className="space-y-2">
            <CarSearch small vehicles={vehicles} onPick={(c) => apply({ brand: c.brand, model: c.model, year: "" })} />
            {select("brand", "Car Brand", "Choose brand", <BrandOptions vehicles={vehicles} />, { model: "", year: "" })}
            {brand && brand.models.length > 0 && select("model", "Car Model", "Any model", brand.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>))}
            {brand && brand.years.length > 0 && select("year", "Manufacturing Year", "Any year", brand.years.map((y) => <option key={y}>{y}</option>))}
          </div>
        </fieldset>
      )}
      {categories.length > 0 && (
        <fieldset><legend className={heading}>Category</legend>
          {option("All categories", !values.category && !values.sub, { category: "", sub: "" })}
          {categories.map((c) => (
            <div key={c.slug}>
              {option(c.name, values.category === c.slug && !values.sub, { category: c.slug, sub: "" }, c.count)}
              {values.category === c.slug && c.children.map((s) => <div key={s.slug}>{option(s.name, values.sub === s.slug, { sub: values.sub === s.slug ? "" : s.slug }, s.count, true)}</div>)}
            </div>
          ))}
        </fieldset>
      )}
      <fieldset><legend className={heading}>Show Only</legend>
        {check("In stock", values.stock === "in", { stock: values.stock === "in" ? "" : "in" })}
        {!hideNew && check("New arrivals", values.new === "1", { new: values.new === "1" ? "" : "1" })}
        {check("Universal fit", values.fit === "universal", { fit: values.fit === "universal" ? "" : "universal" })}
        {check("Made for a specific car", values.fit === "specific", { fit: values.fit === "specific" ? "" : "specific" })}
      </fieldset>
    </div>
  );
}
