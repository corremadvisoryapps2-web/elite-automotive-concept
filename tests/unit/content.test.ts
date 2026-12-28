import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => ({ SITE_URL: "https://example.com" }));
import { CATEGORY_HELP } from "@/content/categories";
import { guideBySlug, GUIDES } from "@/content/guides";
const { carsOf, productDescription, productQuestions, productTitle } = await import("@/lib/structured");
type Product = Parameters<typeof productTitle>[0];
const polo = (from: number | null, to: number | null) => ({ year_from: from, year_to: to, car_brands: { name: "Volkswagen" }, car_models: { name: "Polo", year_from: 2010, year_to: null } });
const product = (p: object) => ({ name: "Splitter", short_description: "Front splitter.", description: "", display_price: null, display_sale_price: null, is_universal: false, product_compatibility: [], package_contents: "", warranty_info: "", cod_available: true, ...p }) as unknown as Product;

describe("guides and category help", () => {
  it("fits in a Google result, and every link to a guide exists", () => {
    expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(GUIDES.length);
    for (const g of [...GUIDES, ...Object.values(CATEGORY_HELP)]) { expect(g.description.length).toBeLessThanOrEqual(165); expect(g.faqs.length).toBeGreaterThan(0); }
    const linked = [...Object.values(CATEGORY_HELP).flatMap((c) => c.guides ?? []), ...JSON.stringify([GUIDES, CATEGORY_HELP]).matchAll(/\/guides\/([a-z-]+)/g)].map((x) => (typeof x === "string" ? x : x[1]));
    for (const slug of linked) expect(guideBySlug(slug), slug).toBeTruthy();
  });
});
describe("product text for search engines", () => {
  it("shows the sale price, and never promises a price that is not set", () => {
    expect(productTitle(product({}))).toBe("Splitter in India");
    const priced = product({ display_price: 20000, display_sale_price: 13999 });
    expect(productTitle(priced)).toBe("Splitter Price in India"); expect(productDescription(priced)).toContain("₹13,999");
    expect(JSON.stringify(productQuestions(product({})))).not.toContain("₹");
  });
  it("uses only the years saved for the product", () => {
    expect(carsOf(product({ product_compatibility: [polo(2011, 2018)] }))).toBe("Volkswagen Polo (2011 to 2018)");
    expect(carsOf(product({ product_compatibility: [polo(null, null)] }))).toBe("Volkswagen Polo");
    expect(productQuestions(product({}))[0][1]).toContain("we will confirm the fit");
  });
});
