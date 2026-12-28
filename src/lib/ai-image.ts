import "server-only";

const MODEL = "google/gemini-3.1-flash-image";
/** The AI looked at the photo and could not use it. */
export class UnusablePhoto extends Error {}

/** Asks the AI for one picture. On Vercel the website signs in by itself, so there is no key to store; the cost comes off the team's AI Gateway credits. */
export async function editPhoto(request: Request, prompt: string, pictures: Buffer[]): Promise<Buffer> {
  const token = process.env.AI_GATEWAY_API_KEY || request.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  if (!token) throw new Error("AI pictures are not set up: no AI Gateway sign-in found.");
  const res = await fetch(`${process.env.AI_GATEWAY_URL || "https://ai-gateway.vercel.sh/v1"}/chat/completions`, {
    method: "POST", signal: AbortSignal.timeout(100_000), cache: "no-store",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL, modalities: ["text", "image"], stream: false,
      // Only companies that agree not to keep the pictures may handle them.
      providerOptions: { gateway: { zeroDataRetention: true } },
      messages: [{ role: "user", content: [{ type: "text", text: prompt }, ...pictures.map((p) => ({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${p.toString("base64")}` } }))] }],
    }),
  });
  if (!res.ok) throw new Error(`AI Gateway answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const message = (await res.json()).choices?.[0]?.message as { content?: string; images?: { image_url?: { url?: string } }[] } | undefined;
  const data = message?.images?.at(-1)?.image_url?.url?.split(";base64,")[1];
  if (!data) throw new UnusablePhoto((message?.content ?? "").slice(0, 200));
  return Buffer.from(data, "base64");
}
