import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { getCatalogue, getCategories, getVehicleOptions, PAGE_SIZE, type CatalogueQuery } from "@/lib/data";
import { ContactButton } from "./contact";
import { Filters, SortSelect, type FilterValues } from "./filters";
import { EmptyState, ProductGrid } from "./product-card";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const SORTS = ["newest", "popular", "rating", "name_asc", "name_desc"] as const;
const KEYS = ["q", "category", "sub", "brand", "model", "year", "fit", "stock", "new", "sort"] as const;

export async function CatalogueView({ path, searchParams, category, onlyNew }: { path: string; searchParams: SearchParams; category?: string; onlyNew?: boolean }) {
  const raw = await searchParams;
  const values: FilterValues = {};
  for (const k of KEYS) { const v = raw[k]; if (typeof v === "string" && v.trim()) values[k] = v.trim().slice(0, 100); }
  const page = Math.min(500, Math.max(1, Math.trunc(Number(raw.page)) || 1));
  const [{ tree }, vehicles] = await Promise.all([getCategories(), getVehicleOptions()]);
  const query: CatalogueQuery = {
    q: values.q, category: values.sub ?? category ?? values.category, brand: values.brand, model: values.model,
    year: /^\d{4}$/.test(values.year ?? "") ? Number(values.year) : undefined,
    fit: values.fit === "universal" || values.fit === "specific" ? values.fit : undefined,
    stock: values.stock === "in" || values.stock === "out" ? values.stock : undefined,
    isNew: onlyNew || values.new === "1", sort: SORTS.find((s) => s === values.sort), page,
  };
  const activeCount = KEYS.filter((k) => k !== "sort" && k !== "q" && values[k]).length;
  return (
    <div className="wrap pb-20">
      <Filters values={values} vehicles={vehicles} lockedCategory={category} hideNew={onlyNew} activeCount={activeCount}
        categories={tree.map((c) => ({ name: c.name, slug: c.slug, children: c.children.map((s) => ({ name: s.name, slug: s.slug })) }))} />
      <Suspense key={JSON.stringify(query)} fallback={<GridSkeleton />}>
        <Results query={query} values={values} path={path} filtered={activeCount > 0 || !!values.q} />
      </Suspense>
    </div>
  );
}

async function Results({ query, values, path, filtered }: { query: CatalogueQuery; values: FilterValues; path: string; filtered: boolean }) {
  const { products, total } = await getCatalogue(query);
  const pages = Math.ceil(total / PAGE_SIZE);
  const page = query.page ?? 1;
  const href = (n: number) => { const q = new URLSearchParams(Object.entries(values) as [string, string][]); if (n > 1) q.set("page", String(n)); return `${path}${q.size ? `?${q}` : ""}`; };
  if (!products.length) {
    return (
      <div className="mt-8">
        <EmptyState title={filtered || page > 1 ? "No products match your search" : "Products are coming soon"}>
          <p>{filtered ? "Try removing a filter or using a different word. Our team can also check whether we can source it for you." : "We are adding products to this collection. Contact our team to ask about a specific accessory."}</p>
          <div className="flex flex-wrap justify-center gap-3">{(filtered || page > 1) && <Link href={path} className="btn btn-outline">Clear all filters</Link>}<ContactButton /></div>
        </EmptyState>
      </div>
    );
  }
  return (
    <>
      <div className="mt-8 mb-5 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm">
          {total} {total === 1 ? "product" : "products"}{values.q && <> for “{values.q}”</>}
          {filtered && <Link href={path} className="ml-3 text-electric underline underline-offset-4">Clear all</Link>}
        </p>
        <SortSelect values={values} />
      </div>
      {values.brand && values.fit !== "specific" && <p className="mb-5 text-sm">Universal products are included after exact matches. Please confirm the fit with our team before ordering.</p>}
      <ProductGrid products={products} heading="h2" priorityCount={page === 1 ? 2 : 0} />
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {page > 1 && <Link href={href(page - 1)} rel="prev" className="btn btn-outline"><ChevronLeft className="size-4" aria-hidden="true" />Previous</Link>}
          <span className="px-3 text-sm">Page {page} of {pages}</span>
          {page < pages && <Link href={href(page + 1)} rel="next" className="btn btn-outline">Next<ChevronRight className="size-4" aria-hidden="true" /></Link>}
        </nav>
      )}
    </>
  );
}

export function GridSkeleton() {
  return (
    <div className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="Loading products">
      {Array.from({ length: 8 }, (_, i) => <div key={i} className="card overflow-hidden"><div className="skeleton aspect-square" /><div className="space-y-3 p-4"><div className="skeleton h-4 w-1/3 rounded" /><div className="skeleton h-6 w-3/4 rounded" /><div className="skeleton h-12 rounded" /><div className="skeleton h-11 rounded" /></div></div>)}
    </div>
  );
}
