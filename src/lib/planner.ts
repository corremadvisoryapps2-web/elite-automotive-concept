import { carName, FUELS, type Car, type Fit } from "./fit";
import { formatPrice } from "./format";
import { COLOURS } from "./car-studio";

/** "Build Your Car": what a visitor can choose, how a build is written in a link, and how its cost is estimated. */
export type PlanItem = { id: string; name: string; slug: string; price: number | null; from: boolean; fitting: number | null; unverified: boolean };
export type Plan = { car: Car; colour: string; parts: string[] };
export const MAX_PARTS = 20;

/** A car has one of each of these, so a new choice takes the place of the old one. */
const ONE_OF = [["steering-wheels", "bmw-steering-wheels"], ["bonnets"], ["spoilers"], ["rear-diffusers"], ["full-car-body-kits"], ["valvetronic-exhaust-systems"], ["splitters"], ["side-skirts"], ["fog-lamps"], ["gear-knobs"], ["dual-tip-exhausts", "single-tip-exhausts"], ["air-filters"]];
export const replaces = (a: string, b: string) => ONE_OF.some((set) => set.includes(a) && set.includes(b));

/** A short link that opens the same build on any device. Parts are written as the first 8 letters of their id. */
export function planQuery({ car, colour, parts }: Plan): string {
  const q = new URLSearchParams({ brand: car.brand, model: car.model, colour });
  if (car.year) q.set("year", String(car.year));
  if (car.variant) q.set("variant", car.variant);
  if (car.fuel) q.set("fuel", car.fuel);
  if (parts.length) q.set("parts", parts.map((p) => p.slice(0, 8)).join("."));
  return q.toString();
}
type Vehicle = { name: string; slug: string; models: { name: string; slug: string }[] };
export function readPlan(search: string, vehicles: Vehicle[], ids: string[]): { car: Car | null; colour: string; parts: string[] } {
  const q = new URLSearchParams(search), brand = vehicles.find((v) => v.slug === q.get("brand")), model = brand?.models.find((m) => m.slug === q.get("model")), year = Number(q.get("year"));
  return {
    car: brand && model ? { brand: brand.slug, brandName: brand.name, model: model.slug, modelName: model.name, year: year >= 1950 && year <= 2100 ? Math.trunc(year) : null, variant: (q.get("variant") ?? "").slice(0, 40), fuel: FUELS.find((f) => f === q.get("fuel")) ?? "" } : null,
    colour: COLOURS.find((c) => c.key === q.get("colour"))?.key ?? "white",
    parts: [...new Set((q.get("parts") ?? "").split(".").flatMap((x) => (x.length === 8 ? ids.find((id) => id.startsWith(x)) ?? [] : [])))].slice(0, MAX_PARTS),
  };
}

/** Adds up only real prices from the website. Everything else is counted as "to be quoted", never guessed. */
export function planCost(items: Pick<PlanItem, "price" | "fitting" | "from">[]) {
  const sum = (k: "price" | "fitting") => items.reduce((n, i) => n + Number(i[k] ?? 0), 0);
  const parts = sum("price"), fitting = sum("fitting");
  return { parts, fitting, total: parts + fitting, toQuote: items.filter((i) => i.price === null).length, fittingToQuote: items.filter((i) => i.fitting === null).length, from: items.some((i) => i.price !== null && i.from) };
}
export const priceText = (p: Pick<PlanItem, "price" | "from">) => (p.price === null ? "Price on request" : `${p.from ? "From " : ""}${formatPrice(Number(p.price))}`);

export function planMessage(plan: Plan, items: (PlanItem & { fit: Fit })[], siteUrl: string, note = "") {
  const cost = planCost(items), colour = COLOURS.find((c) => c.key === plan.colour)?.name;
  return [
    "Hello Elite Automotive Concepts, please send me a quotation for my build.", "",
    `My car: ${carName(plan.car)}${plan.car.fuel ? `, ${plan.car.fuel}` : ""}${colour ? `, ${colour.toLowerCase()}` : ""}`, "",
    ...items.map((i, n) => `${n + 1}. ${i.name} (${priceText(i)})`), "",
    cost.total > 0 ? `Estimate on the website: ${cost.from ? "from " : ""}${formatPrice(cost.total)}${cost.toQuote ? `, plus ${cost.toQuote} to be quoted` : ""}` : "All parts need a quotation.",
    ...(items.some((i) => i.unverified) ? ["I understand that road-use approval is not verified for some of these parts."] : []),
    ...(note.trim() ? ["", note.trim()] : []), "", `My build: ${siteUrl}/build-your-car?${planQuery(plan)}`,
  ].join("\n");
}
