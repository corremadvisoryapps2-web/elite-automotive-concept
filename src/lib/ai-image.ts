import "server-only";
import { cleanKey } from "./secret";

const MODEL = "gemini-3.1-flash-image";
/** The AI looked at the photo and could not use it. */
export class UnusablePhoto extends Error {}

async function post(service: string, url: string, headers: Record<string, string>, body: unknown) {
  const res = await fetch(url, { method: "POST", signal: AbortSignal.timeout(100_000), cache: "no-store", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`${service} answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** Straight to Google, paid from the prepaid balance in Google AI Studio. Needs the private setting GEMINI_API_KEY. */
async function google(prompt: string, pictures: string[]) {
  const answer = await post("Google", `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, { "x-goog-api-key": cleanKey("GEMINI_API_KEY", process.env.GEMINI_API_KEY) }, {
    contents: [{ role: "user", parts: [{ text: prompt }, ...pictures.map((data) => ({ inlineData: { mimeType: "image/jpeg", data } }))] }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { imageSize: "1K" } },
  });
  const parts = ((answer.candidates?.[0]?.content?.parts ?? []) as { text?: string; thought?: boolean; inlineData?: { data?: string } }[]).filter((p) => !p.thought);
  return { data: parts.findLast((p) => p.inlineData?.data)?.inlineData?.data, text: parts.map((p) => p.text ?? "").join("") };
}

/** Through Vercel, paid from the AI Gateway balance. On Vercel the website signs in by itself, so there is no key to store. */
async function vercel(request: Request, prompt: string, pictures: string[]) {
  const token = process.env.AI_GATEWAY_API_KEY || request.headers.get("x-vercel-oidc-token");
  if (!token) throw new Error("AI pictures are not set up: add GEMINI_API_KEY or use Vercel AI Gateway. See docs/SETUP.md.");
  const answer = await post("AI Gateway", `${process.env.AI_GATEWAY_URL || "https://ai-gateway.vercel.sh/v1"}/chat/completions`, { Authorization: `Bearer ${token}` }, {
    model: `google/${MODEL}`, modalities: ["text", "image"], stream: false,
    providerOptions: { gateway: { zeroDataRetention: true } },   // only companies that agree not to keep the pictures
    messages: [{ role: "user", content: [{ type: "text", text: prompt }, ...pictures.map((data) => ({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${data}` } }))] }],
  });
  const message = answer.choices?.[0]?.message as { content?: string; images?: { image_url?: { url?: string } }[] } | undefined;
  return { data: message?.images?.at(-1)?.image_url?.url?.split(";base64,")[1], text: message?.content ?? "" };
}

/** Asks the AI for one picture. */
export async function editPhoto(request: Request, prompt: string, photos: Buffer[]): Promise<Buffer> {
  const pictures = photos.map((p) => p.toString("base64"));
  const { data, text } = process.env.GEMINI_API_KEY ? await google(prompt, pictures) : await vercel(request, prompt, pictures);
  if (!data) throw new UnusablePhoto(text.slice(0, 200));
  return Buffer.from(data, "base64");
}
