import { describe, expect, it } from "vitest";
import { fitOf } from "@/lib/fit";
import { planCost, planMessage, planQuery, readPlan, replaces } from "@/lib/planner";

const rule = (x = {}) => ({ brand: "honda", model: "civic", from: 2006, to: 2011, note: "", ...x }), civic = (year: number | null) => ({ brand: "honda", model: "civic", year });
describe("does it fit", () => {
  it("follows the product's own list and never guesses", () => {
    const p = { universal: false, rules: [rule()] };
    expect(fitOf(p, civic(2010)).fit).toBe("listed"); expect(fitOf(p, civic(null)).fit).toBe("year"); expect(fitOf(p, civic(2020))).toEqual({ fit: "no", note: "Listed for 2006 to 2011" });
    expect(fitOf(p, { brand: "honda", model: "city", year: 2010 }).fit).toBe("no"); expect(fitOf({ universal: false, rules: [] }, civic(2010)).fit).toBe("no");
  });
  it("needs a check when the list has no years, or the part is universal", () => {
    expect(fitOf({ universal: false, rules: [rule({ from: null, to: null })] }, civic(2010)).fit).toBe("year"); expect(fitOf({ universal: true, rules: [] }, civic(2010)).fit).toBe("universal"); expect(fitOf({ universal: false, rules: [rule({ model: "" })] }, { brand: "honda", model: "city", year: 2010 }).fit).toBe("listed");
  });
});
const ids = ["aaaaaaaa-0000-4000-8000-000000000001", "bbbbbbbb-0000-4000-8000-000000000002"], vehicles = [{ name: "Honda", slug: "honda", models: [{ name: "Civic", slug: "civic" }] }];
const car = { brand: "honda", brandName: "Honda", model: "civic", modelName: "Civic", year: 2010, variant: "V MT", fuel: "Diesel" }, plan = { car, colour: "red", parts: ids };
const item = (x = {}) => ({ id: ids[0], name: "Spoiler", slug: "s", price: 8000, from: false, fitting: 1500, unverified: false, fit: "listed" as const, ...x });
describe("a build", () => {
  it("survives a link, and ignores what is not real", () => {
    expect(readPlan(planQuery(plan), vehicles, ids)).toEqual(plan);
    expect(readPlan("brand=honda&model=x&colour=pink&parts=a.bbbbbbbb.bbbbbbbb.zzzzzzzz", vehicles, ids)).toEqual({ car: null, colour: "white", parts: [ids[1]] });
  });
  it("adds only real prices and counts the rest", () => {
    expect(planCost([item(), item({ price: null, fitting: null }), item({ price: 500.5, from: true, fitting: 0 })])).toEqual({ parts: 8500.5, fitting: 1500, total: 10000.5, toQuote: 1, fittingToQuote: 1, from: true });
    expect(planCost([item({ price: null, fitting: null })]).total).toBe(0);
  });
  it("writes a message with the car, parts, estimate and link", () => {
    const m = planMessage(plan, [item({ unverified: true }), item({ name: "Tip", price: null })], "https://x.test", "Alloy wheels too");
    for (const x of ["Honda Civic V MT 2010, Diesel, red", "1. Spoiler (₹8,000)", "2. Tip (Price on request)", "plus 1 to be quoted", "road-use approval is not verified", "Alloy wheels too", "https://x.test/build-your-car?brand=honda"]) expect(m).toContain(x);
  });
  it("has one steering wheel but may have several lights", () => { expect(replaces("steering-wheels", "bmw-steering-wheels")).toBe(true); expect(replaces("headlights", "headlights")).toBe(false); });
});
