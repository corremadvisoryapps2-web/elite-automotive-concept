import { getCardsById, getCarPages, getCarProducts } from "@/lib/data";
import { thumbUrl } from "@/lib/media";

/** Fresh names, prices and stock for the products saved on a visitor's device. */
export async function GET(request: Request) {
  const ids = [...new Set((new URL(request.url).searchParams.get("ids") ?? "").split(",").filter((x) => /^[0-9a-f-]{36}$/.test(x)))].slice(0, 30);
  if (!ids.length) return Response.json({ products: [] });
  try {
    const cards = await getCardsById(ids);
    // More parts for the same car. Only cars with their own page have enough parts to suggest.
    const car = (await getCarPages()).map((c) => ({ c, n: c.ids.filter((id) => ids.includes(id)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n)[0]?.c;
    const kinds = new Set(cards.map((c) => c.categoryName)), more = car ? (await getCarProducts(car.ids)).filter((p) => !ids.includes(p.id) && p.cover && p.stock_status !== "out_of_stock" && !kinds.has(p.categoryName) && kinds.add(p.categoryName)).slice(0, 4) : [];
    return Response.json({ suggestions: car && more.length ? { car: car.name, href: `/cars/${car.slug}`, products: more } : null, products: ids.flatMap((id) => { const p = cards.find((c) => c.id === id); return p ? [{ id, name: p.name, slug: p.slug, category: p.categoryName, photo: thumbUrl(p.cover, 200), price: p.display_sale_price ?? p.display_price, from: p.price_is_from, unverified: p.unverified, out: p.stock_status === "out_of_stock" }] : []; }) }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    console.error("wishlist failed", e);
    return Response.json({ error: "Your wishlist could not be loaded. Please try again." }, { status: 503 });
  }
}
