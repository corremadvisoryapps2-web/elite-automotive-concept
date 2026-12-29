import "server-only";
import { z } from "zod";
import { SCHEMA, type Turn } from "./ask";
import { cleanKey } from "./secret";

/** The second one steps in when the first is overloaded. */
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
/** Google's limit for this key is reached, or the service is overloaded. */
export class Busy extends Error {}
/** The button is shown only when the private setting exists. */
export const askReady = () => !!process.env.GEMINI_API_KEY?.trim();

const reply = z.object({ answer: z.string().trim().min(1), products: z.array(z.string()).catch([]), contact: z.boolean().catch(false) });

/** Asks for one answer, and tries the second model when the first is busy or answers in the wrong shape. */
export async function answer(system: string, turns: Turn[]) {
  try { return await ask(MODELS[0], system, turns); } catch (first) {
    try { return await ask(MODELS[1], system, turns); } catch (second) { throw second instanceof Busy ? second : first; }
  }
}

/** Asks Google's Gemini for one answer, in the shape the website expects. */
async function ask(model: string, system: string, turns: Turn[]) {
  const res = await fetch(`${process.env.GEMINI_URL || "https://generativelanguage.googleapis.com"}/v1beta/models/${model}:generateContent`, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(12_000),
    headers: { "Content-Type": "application/json", "x-goog-api-key": cleanKey("GEMINI_API_KEY", process.env.GEMINI_API_KEY) },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: turns.map((t) => ({ role: t.role === "user" ? "user" : "model", parts: [{ text: t.text }] })),
      generationConfig: { maxOutputTokens: 1200, responseMimeType: "application/json", responseSchema: SCHEMA },
    }),
  });
  if (res.status === 429 || res.status === 503) throw new Busy(`Google answered ${res.status}`);
  if (!res.ok) throw new Error(`Google answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const parts = ((await res.json()).candidates?.[0]?.content?.parts ?? []) as { text?: string; thought?: boolean }[];
  return reply.parse(JSON.parse(parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("")));
}
