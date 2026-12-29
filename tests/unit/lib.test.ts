import { estimate, quoteMessage } from "@/lib/quote";
import { describe, expect, it } from "vitest";
import { instagramDmUrl, telUrl, whatsappUrl } from "@/lib/contact";
import { slugify } from "@/lib/format";
import { cleanPath } from "@/lib/use-path";

describe("contact links", () => {
  it("opens WhatsApp with the product details filled in", () => {
    const url = new URL(whatsappUrl("919800000000", "https://example.com", { id: "1", name: "Body Kit & Lip", slug: "body-kit", outOfStock: false }));
    expect(url.host).toBe("wa.me"); expect(url.pathname).toBe("/919800000000");
    const text = url.searchParams.get("text")!;
    for (const part of ["Body Kit & Lip", "price, availability, vehicle compatibility and delivery details", "https://example.com/products/body-kit"]) expect(text).toContain(part);
  });
  it("opens Instagram messages and the phone dialler", () => { expect(instagramDmUrl("elite.auto")).toBe("https://ig.me/m/elite.auto"); expect(telUrl("+919800000000")).toBe("tel:+919800000000"); });
});
describe("slugify", () => { it("makes clean web addresses", () => { expect(slugify("  Akrapovič Dual Tip, 3.5\" & More ")).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/); expect(slugify("!!!")).toBe(""); }); });

it("treats Vercel's name for the homepage as the homepage", () => {
  expect(cleanPath("/index")).toBe("/");
  expect(cleanPath("/products")).toBe("/products");
});

describe("discounts", () => {
  it("never promises more than the customer gets", async () => {
    const { percentOff, priceAfter } = await import("../../src/lib/format");
    expect([percentOff(10000, 8500), percentOff(999, 700), percentOff(100, 99.5), percentOff(100, 100), percentOff(100, 120), percentOff(0, 0)]).toEqual([15, 29, 0, 0, 0, 0]);
    for (const price of [499, 999, 1010, 12345, 99999]) for (let pc = 1; pc < 95; pc++) expect(percentOff(price, priceAfter(price, pc))).toBeGreaterThanOrEqual(pc);
  });
});

describe("wishlist estimate", () => {
  const a = { name: "Tip", slug: "tip", price: 1500, from: false }, b = { name: "Kit", slug: "kit", price: null, from: false };
  it("adds up only the prices that are shown, and never invents one", () => {
    expect(estimate([a, b])).toEqual({ total: 1500, priced: 1, asked: 1, from: false }); expect(estimate([b]).priced).toBe(0); expect(estimate([{ ...a, from: true }]).from).toBe(true);
    const text = quoteMessage([a, b], " Polo ", "https://x.in"); expect(text).toContain("My car: Polo"); expect(text).toContain("1. Tip (₹1,500)\nhttps://x.in/products/tip"); expect(text).toContain("2. Kit\n");
  });
});
