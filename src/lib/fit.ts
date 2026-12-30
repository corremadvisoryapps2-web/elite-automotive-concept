import { formatYears } from "./format";

/** One line of a product's compatibility list. */
export type FitRule = { brand: string; /** Empty means every model of the brand. */ model: string; from: number | null; to: number | null; note: string };
export type Car = { brand: string; brandName: string; model: string; modelName: string; year: number | null; variant: string; fuel?: string };
export const FUELS = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"] as const;
/** `year`: the model is listed, but not the year (or the visitor did not choose one). */
export type Fit = "listed" | "year" | "universal" | "no";

export const FIT_LABEL: Record<Exclude<Fit, "no">, string> = { listed: "Listed for your car", year: "Listed for this model. We confirm your year", universal: "Universal fit. We confirm it for your car" };

/** Reads the product's own compatibility list. It never guesses: a car that is not listed does not fit, unless the part is universal. */
export function fitOf(p: { universal: boolean; rules: FitRule[] }, car: Pick<Car, "brand" | "model" | "year">): { fit: Fit; note: string } {
  const same = p.rules.filter((r) => r.brand === car.brand && (!r.model || r.model === car.model));
  const inYear = (r: FitRule) => !car.year || ((!r.from || car.year >= r.from) && (!r.to || car.year <= r.to));
  const hit = same.find((r) => inYear(r) && (r.from || r.to)) ?? same.find(inYear);
  if (hit) return { fit: car.year && (hit.from || hit.to) ? "listed" : "year", note: hit.note };
  if (p.universal) return { fit: "universal", note: "" };
  return { fit: "no", note: same.length ? `Listed for ${same.map((r) => formatYears(r.from, r.to)).filter(Boolean).join(", ")}` : "" };
}
export const carName = (c: Pick<Car, "brandName" | "modelName" | "variant" | "year">) => [c.brandName, c.modelName, c.variant, c.year].filter(Boolean).join(" ");
/** Oldest first model year offered in the lists. */
export const YEARS = (now = new Date().getFullYear()) => Array.from({ length: now + 1 - 1999 }, (_, i) => now + 1 - i);
