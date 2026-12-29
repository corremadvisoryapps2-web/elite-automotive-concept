import "server-only";
import { cleanKey } from "./secret";

const MODEL = "gemini-3.1-flash-image";
/** Pictures need a paid balance at Google, so they have their own switch. CAR_STUDIO=on shows the visitor's own car on /build-your-car,
 *  CAR_STUDIO=test shows it only on the unlisted page /build-your-car-test. Empty: everyone sees the concept car. */
export const studioMode = () => (process.env.GEMINI_API_KEY?.trim() && ["on", "test"].includes(process.env.CAR_STUDIO ?? "") ? (process.env.CAR_STUDIO as "on" | "test") : null);

/** Asks Google's Gemini for one picture. The pictures given are JPEG. */
export async function makePicture(prompt: string, pictures: Buffer[]): Promise<Buffer> {
  const res = await fetch(`${process.env.GEMINI_URL || "https://generativelanguage.googleapis.com"}/v1beta/models/${MODEL}:generateContent`, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(70_000),
    headers: { "Content-Type": "application/json", "x-goog-api-key": cleanKey("GEMINI_API_KEY", process.env.GEMINI_API_KEY) },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }, ...pictures.map((p) => ({ inlineData: { mimeType: "image/jpeg", data: p.toString("base64") } }))] }],
      generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { imageSize: "1K", aspectRatio: "3:2" } },
    }),
  });
  if (!res.ok) throw new Error(`Google answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const parts = ((await res.json()).candidates?.[0]?.content?.parts ?? []) as { text?: string; thought?: boolean; inlineData?: { data?: string } }[];
  const data = parts.findLast((p) => !p.thought && p.inlineData?.data)?.inlineData?.data;
  if (!data) throw new Error(`Google sent no picture: ${parts.map((p) => p.text ?? "").join("").slice(0, 200)}`);
  return Buffer.from(data, "base64");
}
