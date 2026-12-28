import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const { editPhoto, UnusablePhoto } = await import("@/lib/ai-image");

const photo = Buffer.from("car"), made = Buffer.from("made").toString("base64");
const answer = (body: unknown, status = 200) => { const f = vi.fn(async (...a: [string, RequestInit]) => { void a; return Response.json(body, { status }); }); vi.stubGlobal("fetch", f); return f; };
const page = (headers = {}) => new Request("https://example.com", { headers });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("asking the AI for a picture", () => {
  it("goes straight to Google when there is a Google key, and keeps the key out of the address", async () => {
    vi.stubEnv("GEMINI_API_KEY", " abc_123\n");
    const f = answer({ candidates: [{ content: { parts: [{ thought: true, inlineData: { data: "ZHJhZnQ=" } }, { text: "ok" }, { inlineData: { data: made } }] } }] });
    expect((await editPhoto(page(), "Fit it", [photo])).toString()).toBe("made");
    const [url, init] = f.mock.calls[0];
    expect(url).toMatch(/^https:\/\/generativelanguage\.googleapis\.com\//); expect(url).not.toContain("abc"); expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("abc_123");
    expect(JSON.parse(init.body as string).contents[0].parts[1].inlineData.data).toBe(photo.toString("base64"));
  });
  it("uses Vercel's own sign-in without a Google key", async () => {
    const f = answer({ choices: [{ message: { images: [{ image_url: { url: `data:image/png;base64,${made}` } }] } }] });
    expect((await editPhoto(page({ "x-vercel-oidc-token": "t" }), "Fit it", [photo])).toString()).toBe("made");
    expect((f.mock.calls[0][1].headers as Record<string, string>).Authorization).toBe("Bearer t");
  });
  it("tells an unusable photo apart from a service that is down or not paid", async () => {
    vi.stubEnv("GEMINI_API_KEY", "abc"); answer({ candidates: [{ content: { parts: [{ text: "WRONG PHOTO" }] } }] });
    await expect(editPhoto(page(), "x", [photo])).rejects.toBeInstanceOf(UnusablePhoto);
    answer({ error: "no credit" }, 402); await expect(editPhoto(page(), "x", [photo])).rejects.toThrow("Google answered 402");
  });
  it("says what is missing when nothing is set up", async () => expect(editPhoto(page(), "x", [photo])).rejects.toThrow("not set up"));
});
