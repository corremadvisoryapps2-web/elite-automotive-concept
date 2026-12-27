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
