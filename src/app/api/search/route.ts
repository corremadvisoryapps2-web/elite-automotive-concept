import { getCatalogue } from "@/lib/data";
import { thumbUrl } from "@/lib/media";

/** Suggestions while typing. Uses the same search as the product pages. */
export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return Response.json({ products: [], total: 0 });
  try {
    const { products, total } = await getCatalogue({ q });
    return Response.json({ total, products: products.slice(0, 5).map((p) => ({ slug: p.slug, name: p.name, category: p.categoryName, photo: thumbUrl(p.cover, 200) })) }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } });
  } catch (e) {
    console.error("search suggestions failed", e);
    return Response.json({ products: [], total: 0 }, { status: 503 });
  }
}
