import { z } from "zod";
import { hash, clientIp, rateLimit, visitorHash } from "@/lib/request";
import { serviceDb } from "@/lib/supabase/service";

const body = z.discriminatedUnion("type", [
  z.object({ type: z.literal("visit") }),
  z.object({ type: z.literal("view"), product: z.uuid() }),
  z.object({ type: z.literal("click"), product: z.uuid().nullable(), channel: z.enum(["whatsapp", "instagram", "phone"]), page: z.string().max(300) }),
]);
const BOTS = /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|whatsapp\//i;

/** Counts visits, product views and contact button clicks. Never blocks or breaks the page if it fails. */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.headers.get("host")) return done;
    if (process.env.COUNT_BOTS !== "1" && BOTS.test(request.headers.get("user-agent") ?? "")) return done;
    const event = body.parse(JSON.parse((await request.text()).slice(0, 1000)));
    if (!(await rateLimit(`track:${hash(await clientIp())}`, 240, 600))) return done;
    const db = serviceDb();
    const p_visitor = await visitorHash();
    const { error } =
      event.type === "visit" ? await db.rpc("track_visit", { p_visitor })
      : event.type === "view" ? await db.rpc("track_product_view", { p_product: event.product, p_visitor })
      : await db.rpc("track_contact_click", { p_product: event.product as string, p_channel: event.channel, p_page: event.page, p_visitor });
    if (error) console.error("tracking failed", error.message);
  } catch (e) {
    if (!(e instanceof z.ZodError || e instanceof SyntaxError)) console.error("tracking failed", e);
  }
  return done;
}
