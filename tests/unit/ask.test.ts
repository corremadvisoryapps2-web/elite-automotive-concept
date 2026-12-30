import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { knowledge, language, rank, tidy, unknownAmounts, type AskProduct } from "@/lib/ask";
import { answer, askReady, Busy } from "@/lib/ai-text";

const item = (name: string, more: Partial<AskProduct> = {}): AskProduct => ({ name, slug: name.toLowerCase().replace(/ /g, "-"), category: "Splitters", cars: "", stock_status: "in_stock", is_universal: false, display_price: null, display_sale_price: null, price_is_from: false, installation_cost: "", short_description: "", description: "", package_contents: "", installation_info: "", road: "", warranty_info: "", material: "", dimensions: "", ...more });
const shop = [item("Katana Gear Knob", { is_universal: true }), item("Polo Front Splitter", { cars: "Volkswagen Polo" }), item("Borla Exhaust", { display_price: 18000, display_sale_price: 13999 })];
const facts = (question: string, here?: string) => knowledge({ products: shop, question, here, company: ["Delivers in 7 to 15 days"], faqs: [], policies: [] });

describe("what Mc King may know", () => {
  it("puts the closest products first and keeps the rest", () => {
    expect(rank(shop, "do you have splitters for my polo").list[0].name).toBe("Polo Front Splitter");
    expect(rank(shop, "मेरी कार के लिए").list).toHaveLength(3);
    expect(rank(shop, "will this fit", "katana-gear-knob").list[0].name).toBe("Katana Gear Knob");
  });
  it("gives real prices, and says when there is none", () => {
    const text = facts("borla");
    expect(text).toContain("₹13,999 (actual price ₹18,000)");
    expect(text).toMatch(/polo-front-splitter .*price on request/);
  });
});
describe("amounts of money in answers", () => {
  it("accepts ours in any style and catches invented ones", () => {
    const known = facts("borla");
    for (const s of ["It costs ₹13,999.", "Rs. 13999 only", "13,999 rupees", "Delivery takes 7 to 15 days"]) expect(unknownAmounts(s, known), s).toEqual([]);
    for (const s of ["Only ₹12,500 today", "Rs 9000", "9,000/- final", "5000 रुपये"]) expect(unknownAmounts(s, known), s).toHaveLength(1);
  });
  it("removes links and headings", () => expect(tidy("## Hi\nSee [this](https://bad.example) https://bad.example/x")).toBe("Hi\nSee this"));
});
describe("the language of the answer", () => {
  it("follows the customer, and stays with it for a short reply", () => {
    for (const q of ["Kya COD available hai?", "polo ke liye kitne ka milega"]) expect(language([q]), q).toMatch(/^Hinglish/);
    expect(language(["मेरी स्विफ्ट के लिए क्या है?"])).toMatch(/^Hindi/); expect(language(["Kya COD hai?", "Polo 2018"])).toMatch(/^Hinglish/);
    for (const q of [["Do you have parts for the Polo?"], ["Kya COD hai?", "Can you tell me in English please"]]) expect(language(q)).toMatch(/^the same/);
  });
});
describe("asking Google", () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
  const google = (status: number, text: string) => { const f = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => Response.json({ candidates: [{ content: { parts: [{ text: "hidden", thought: true }, { text }] } }] }, { status })); vi.stubGlobal("fetch", f); vi.stubEnv("GEMINI_API_KEY", " key-1\n"); return f; };
  it("is off without a key", () => { vi.stubEnv("GEMINI_API_KEY", " "); expect(askReady()).toBe(false); });
  it("sends the key only in the header and reads the answer", async () => {
    const f = google(200, '{"answer":"Yes","products":["a"],"contact":true}');
    expect(await answer("rules", [{ role: "user", text: "Hi" }])).toEqual({ answer: "Yes", products: ["a"], contact: true });
    const [url, init] = f.mock.calls[0];
    expect(url).not.toContain("key-1"); expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("key-1");
  });
  it("tries the second model when the first is busy", async () => {
    google(200, ""); const f = vi.fn(async (url: string) => (url.includes("3.5") ? new Response("", { status: 503 }) : Response.json({ candidates: [{ content: { parts: [{ text: '{"answer":"Hi","products":[],"contact":false}' }] } }] })));
    vi.stubGlobal("fetch", f); expect((await answer("r", [])).answer).toBe("Hi"); expect(f).toHaveBeenCalledTimes(2);
  });
  it("tells a full service from a broken answer", async () => {
    google(429, ""); await expect(answer("r", [])).rejects.toBeInstanceOf(Busy);
    google(200, "not json"); await expect(answer("r", [])).rejects.toBeInstanceOf(SyntaxError);
  });
});
