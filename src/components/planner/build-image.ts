import { carName, type Fit } from "@/lib/fit";
import { formatPrice } from "@/lib/format";
import { planCost, priceText, type Plan, type PlanItem } from "@/lib/planner";

type Item = PlanItem & { photo: string | null; fit: Fit };
const load = (src: string) => new Promise<HTMLImageElement | null>((done) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => done(i); i.onerror = () => done(null); i.src = src.startsWith("http") ? `${src}?summary` : src; setTimeout(() => done(null), 8000); });

/** Draws the build as one picture: easy to keep, print or send in a chat. */
export async function buildImage(plan: Plan, items: Item[], siteUrl: string, picture: string | null): Promise<Blob> {
  const W = 1080, ROW = 150, M = 64, cost = planCost(items);
  const concept = `/machine/paint/${plan.colour}-front-wide.webp`, own = picture && (await load(picture));
  const [car, logo, ...photos] = await Promise.all([own || load(concept), load("/brand/logo.webp"), ...items.map((i) => (i.photo ? load(i.photo) : null))]);
  await document.fonts?.ready;
  const css = getComputedStyle(document.documentElement), head = css.getPropertyValue("--font-heading") || "sans-serif", sans = css.getPropertyValue("--font-sans") || "sans-serif";
  const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = W; c.height = 860 + items.length * ROW + 420;
  const probe = document.createElement("span"); probe.className = "font-heading"; document.body.append(probe); const H = getComputedStyle(probe).fontFamily || head; probe.className = "font-sans"; const T = getComputedStyle(probe).fontFamily || sans; probe.remove();
  /** Writes text on as many lines as it needs (at most `max`) and returns the next free height. */
  const write = (text: string, x: number, y: number, font: string, colour: string, width: number, line: number, max = 9) => {
    g.font = font; g.fillStyle = colour; const words = text.split(" "); let row = "", n = 0;
    for (const w of words) { const next = row ? `${row} ${w}` : w; if (g.measureText(next).width > width && row) { n++; if (n === max) { g.fillText(`${row}…`, x, y); return y + line; } g.fillText(row, x, y); y += line; row = w; } else row = next; }
    g.fillText(row, x, y); return y + line;
  };
  g.fillStyle = "#0b0e11"; g.fillRect(0, 0, W, c.height);
  // The logo has a black background, so only its lighter parts are drawn.
  if (logo) { g.globalCompositeOperation = "lighten"; g.drawImage(logo, M, 48, 260, (260 * logo.height) / logo.width); g.globalCompositeOperation = "source-over"; }
  g.fillStyle = "#d32f35"; g.fillRect(M, 170, 90, 6);
  let y = write("MY BUILD", M, 262, `700 92px ${H}`, "#ffffff", W - 2 * M, 60, 1);
  y = write(carName(plan.car), M, y + 4, `600 44px ${H}`, "#c0c7ce", W - 2 * M, 48, 2);
  if (car) { const w = own ? 760 : 900; if (!own) g.globalCompositeOperation = "lighten"; g.drawImage(car, (W - w) / 2, y - 20, w, (w * car.height) / car.width); g.globalCompositeOperation = "source-over"; }
  y = write(own ? "Picture made by AI, to give an idea. The real car and fit can differ." : `Concept car in ${plan.colour}, for illustration. It is not the real model.`, M, y + 500, `400 22px ${T}`, "#9aa4ae", W - 2 * M, 30) + 16;
  items.forEach((i, n) => {
    g.fillStyle = "#252b32"; g.fillRect(M, y, W - 2 * M, 1);
    const p = photos[n]; if (p) { const s = Math.min(p.width, p.height); g.drawImage(p, (p.width - s) / 2, (p.height - s) / 2, s, s, M, y + 15, 120, 120); }
    write(i.name, M + 145, y + 50, `600 32px ${H}`, "#ffffff", 520, 34, 2);
    if (i.unverified) write("Road-use approval not verified", M + 145, y + 126, `400 21px ${T}`, "#c0c7ce", 520, 26, 1);
    g.textAlign = "right"; write(priceText(i), W - M, y + 50, `600 30px ${H}`, "#ffffff", 280, 34, 1); g.textAlign = "left"; y += ROW;
  });
  g.fillStyle = "#00b4e6"; g.fillRect(M, y, W - 2 * M, 4);
  y = write(cost.total > 0 ? `${cost.from || cost.toQuote || cost.fittingToQuote ? "Estimate from " : "Estimate "}${formatPrice(cost.total)}` : "To be quoted", M, y + 80, `700 64px ${H}`, "#ffffff", W - 2 * M, 60, 1);
  y = write(`${cost.toQuote ? `${cost.toQuote} ${cost.toQuote === 1 ? "part is" : "parts are"} priced on request. ` : ""}This is an estimate, not a quotation. Shipping is not included. Fit and road-use rules must be confirmed before you order.`, M, y - 6, `400 24px ${T}`, "#c0c7ce", W - 2 * M, 34);
  y = write(siteUrl.replace(/^https?:\/\//, ""), M, y + 24, `600 30px ${T}`, "#00b4e6", W - 2 * M, 40, 1);
  // Cuts off the space that was not needed.
  const out = document.createElement("canvas"); out.width = W; out.height = Math.min(c.height, Math.ceil(y + 24)); out.getContext("2d")!.drawImage(c, 0, 0);
  return new Promise((done, fail) => out.toBlob((b) => (b ? done(b) : fail(new Error("no picture"))), "image/png"));
}
