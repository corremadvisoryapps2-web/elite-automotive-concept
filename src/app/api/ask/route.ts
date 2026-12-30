import { z } from "zod";
import { answer, askReady, Busy } from "@/lib/ai-text";
import { knowledge, language, RULES, tidy, unknownAmounts } from "@/lib/ask";
import { formatPhone } from "@/lib/contact";
import { getAskProducts, getFaqs, getPolicy, getSettings } from "@/lib/data";
import { rateLimit, visitorHash } from "@/lib/request";

export const maxDuration = 30;
const DAY = 86_400;
/** Counted per device, because many phones in India share one internet address. */
const PER_VISITOR = 30;
/** Answers per day for the whole website. This is what keeps the bill small. */
const PER_DAY = Number(process.env.ASK_DAILY_LIMIT) || 300;

const body = z.object({
  turns: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().trim().min(1).max(2500) })).min(1).max(12),
  here: z.string().max(140).optional(),
}).refine((b) => b.turns.at(-1)!.role === "user" && b.turns.every((t) => t.role === "assistant" || t.text.length <= 500));
const fail = (status: number, message: string) => Response.json({ message }, { status });

/** One answer from "Ask McQueen". Conversations are not stored. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return fail(403, "This request did not come from our website.");
  if (!askReady()) return fail(503, "McQueen is not available right now. Our team is happy to help you.");
  try {
    const raw = await request.text();
    const input = raw.length > 40_000 ? null : body.safeParse(JSON.parse(raw));
    if (!input?.success) return fail(400, "Please write a shorter question.");
    const { turns, here } = input.data;
    if (!(await rateLimit(`ask:${await visitorHash()}`, PER_VISITOR, DAY))) return fail(429, "You have asked a lot of good questions today. Our team can take it from here.");
    if (!(await rateLimit("ask:everyone", PER_DAY, DAY))) return fail(429, "McQueen has answered all the questions for today. Our team is happy to help you.");

    const [s, faqs, products, shipping, returns] = await Promise.all([getSettings(), getFaqs(), getAskProducts(), getPolicy("shipping-policy"), getPolicy("return-and-refund-policy")]);
    const asked = turns.filter((t) => t.role === "user").map((t) => t.text);
    const facts = knowledge({
      products: products.map((x) => x.about), question: asked.slice(-3).join(" "), here, faqs, policies: [shipping, returns].filter((p) => !!p),
      company: [
        `${s.company_name}: ${s.footer_description}`, "Orders are placed by WhatsApp, phone or Instagram. There is no online payment on the website.", "Mainly business customers (B2B), and also retail. Partial COD for retail customers.",
        "Delivers across India, usually in 7 to 15 days after the order is confirmed. The shipping charge depends on the order.", "1 year warranty on every valvetronic exhaust.", "Free gift worth ₹500 on orders above ₹10,000.", "The page “Build Your Car” on this website lets a customer choose a car and several parts, see an estimate and ask for one quotation. There a customer can also pay our team to see a product on a picture of their own car: they press “See It on My Car”, contact our team, pay, and get an access code for their email address. The page shows the price. The page “Collections” groups products by style.",
        ...(s.address ? [`Address: ${s.address.replace(/\s*\n\s*/g, " ")}`] : []), ...(s.business_hours ? [`Hours: ${s.business_hours}`] : []), ...(s.phone_number ? [`Phone: ${formatPhone(s.phone_number)}`] : []), ...(s.email ? [`Email: ${s.email}`] : []),
      ],
    });
    const made = await answer(`${RULES}\n\nINFORMATION\n${facts}\n\nLANGUAGE OF YOUR ANSWER: ${language(asked)}.`, turns);
    const cards = [...new Set(made.products)].map((slug) => products.find((p) => p.card.slug === slug)?.card).filter((c) => !!c).slice(0, 3);
    // A wrong price is the most expensive mistake it could make, so an amount we never wrote is not shown.
    if (unknownAmounts(made.answer, `${facts}\n${asked.join("\n")}`).length) return Response.json({ answer: "I do not want to give you a wrong amount. Our team will confirm the exact price for you.", products: cards, contact: true });
    return Response.json({ answer: tidy(made.answer), products: cards, contact: made.contact });
  } catch (e) {
    if (e instanceof SyntaxError || e instanceof z.ZodError) console.error("ask: unreadable question or answer");
    else console.error("ask failed", e instanceof Error ? e.message : e);
    return e instanceof Busy ? fail(503, "McQueen is busy at the moment. Please try again in a minute, or talk to our team.") : fail(503, "McQueen could not answer this time. Please try again, or talk to our team.");
  }
}
