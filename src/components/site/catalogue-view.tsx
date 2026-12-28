import Link from "next/link";
import { Suspense } from "react";
import { getCatalogue, getCatalogueUpTo, getCategories, getCategoryCounts, getVehicleOptions, PAGE_SIZE, type CatalogueQuery } from "@/lib/data";
import { Catalogue, type FilterValues } from "./catalogue-client";
import { ContactButton } from "./contact";
import { EmptyState, ProductGrid } from "./product-card";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Props = { path: string; searchParams: SearchParams; category?: string; onlyNew?: boolean };
const SORTS = ["recommended", "newest", "popular", "rating", "name_asc", "name_desc"] as const;
const KEYS = ["q", "category", "sub", "brand", "model", "year", "fit", "stock", "new", "sort"] as const;

/** The skeleton only appears on the first visit. Later changes keep the current products on screen until the new ones are ready. */
export const CatalogueView = (props: Props) => <Suspense fallback={<Skeleton />}><Results {...props} /></Suspense>;

async function Results({ path, searchParams, category, onlyNew }: Props) {
  const raw = await searchParams;
  const values: FilterValues = {};
  for (const k of KEYS) { const v = raw[k]; if (typeof v === "string" && v.trim()) values[k] = v.trim().slice(0, 100); }
  const wanted = Math.min(20, Math.max(1, Math.trunc(Number(raw.page)) || 1));
  const query: CatalogueQuery = {
    q: values.q, category: values.sub ?? category ?? values.category, brand: values.brand, model: values.model,
    year: /^\d{4}$/.test(values.year ?? "") ? Number(values.year) : undefined,
    fit: values.fit === "universal" || values.fit === "specific" ? values.fit : undefined,
    stock: values.stock === "in" || values.stock === "out" ? values.stock : undefined,
    isNew: onlyNew || values.new === "1", sort: SORTS.find((s) => s === values.sort) ?? (onlyNew ? "newest" : "recommended"),
  };
  const [{ tree }, vehicles, counts, { products, total }, made] = await Promise.all([getCategories(), getVehicleOptions(), getCategoryCounts(), getCatalogueUpTo(query, wanted), query.brand && !query.fit ? getCatalogue({ ...query, fit: "specific" }) : null]);
  const brand = vehicles.find((v) => v.slug === values.brand), car = brand && [brand.name, brand.models.find((m) => m.slug === values.model)?.name].filter(Boolean).join(" ");
  const filtered = KEYS.some((k) => k !== "sort" && values[k]);
  // Counts are for the whole range, so they are hidden once another filter would make them misleading.
  const narrowed = KEYS.some((k) => !["sort", "category", "sub"].includes(k) && values[k]);
  const count = (...ids: string[]) => (narrowed || !counts ? null : ids.reduce((n, id) => n + (counts.get(id) ?? 0), 0));
  // Empty categories would only lead to an empty page.
  const filled = (...ids: string[]) => !counts || ids.some((id) => counts.has(id));
  const cats = tree.map((c) => ({ ...c, children: c.children.filter((s) => filled(s.id) || s.slug === values.sub) })).filter((c) => c.children.length || filled(c.id) || c.slug === values.category);
  return (
    <Catalogue values={values} vehicles={vehicles} lockedCategory={category} hideNew={onlyNew} total={total} shown={products.length} step={PAGE_SIZE} page={Math.max(1, Math.ceil(products.length / PAGE_SIZE))}
      categories={cats.map((c) => ({ name: c.name, slug: c.slug, count: count(c.id, ...c.children.map((s) => s.id)), children: c.children.map((s) => ({ name: s.name, slug: s.slug, count: count(s.id) })) }))}>
      {!products.length ? (
        <EmptyState title={filtered ? "No products match your search" : "Products are coming soon"}>
          <p>{filtered ? "Try removing a filter or using a different word. Our team can also check whether we can source it for you." : "We are adding products to this collection. Contact our team to ask about a specific accessory."}</p>
          <div className="flex flex-wrap justify-center gap-3">{filtered && <Link href={path} className="btn btn-outline">Clear all filters</Link>}<ContactButton /></div>
        </EmptyState>
      ) : (
        <>
          {made && made.total > 0 && <p className="mb-6 border-l-2 border-racing pl-3 text-sm">Parts made for your car come first, then universal ones. Please confirm the fit with our team before ordering.</p>}
          {made?.total === 0 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-l-2 border-racing pl-3">
              <p className="max-w-xl text-sm">We have not listed a part made only for {car ? <strong className="text-white">{car}</strong> : "your car"} here yet. These are our universal fit items. Ask our team about parts for your car.</p>
              <ContactButton className="btn btn-outline">Ask About My Car</ContactButton>
            </div>
          )}
          <ProductGrid products={products} heading="h2" priorityCount={2} beside />
        </>
      )}
    </Catalogue>
  );
}

const Skeleton = () => (
  <div className="wrap pb-20 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-12" role="status" aria-label="Loading products">
    <div className="hidden space-y-3 lg:block">{Array.from({ length: 9 }, (_, i) => <div key={i} className="skeleton h-9" />)}</div>
    <div>
      <div className="skeleton h-13" /><div className="skeleton mt-6 h-11" />
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i}><div className="skeleton aspect-square" /><div className="skeleton mt-4 h-6 w-3/4" /><div className="skeleton mt-4 h-11" /></div>)}</div>
    </div>
  </div>
);
