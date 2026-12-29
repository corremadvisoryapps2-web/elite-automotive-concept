import { formatPrice } from "./format";

export type QuoteItem = { name: string; slug: string; price: number | null; from: boolean };
/** Adds up only the prices shown on the website. Parts without a price are counted, never guessed. */
export function estimate(items: QuoteItem[]) {
  const priced = items.filter((i) => i.price !== null);
  return { total: priced.reduce((sum, i) => sum + Number(i.price), 0), priced: priced.length, asked: items.length - priced.length, from: priced.some((i) => i.from) };
}
export function quoteMessage(items: QuoteItem[], car: string, siteUrl: string) {
  const list = items.map((i, n) => `${n + 1}. ${i.name}${i.price === null ? "" : ` (${i.from ? "from " : ""}${formatPrice(Number(i.price))})`}\n${siteUrl}/products/${i.slug}`).join("\n");
  return `Hello Elite Automotive Concepts, please send me a quotation for these parts.\n\nMy car: ${car.trim() || "(brand, model, variant, year)"}\n\n${list}\n\nPlease include the price, fitting advice, delivery time and shipping charge.`;
}
