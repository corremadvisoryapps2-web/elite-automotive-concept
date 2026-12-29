import { GUIDES } from "@/content/guides";
import { formatPhone } from "@/lib/contact";
import { getBuilds, getCarPages, getCollections, getMenuCategories, getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/env";

export const revalidate = 3600;
/** A short summary of the website for AI assistants that look for this file. Google ignores it. */
export async function GET() {
  const [s, menu, cars, builds, collections] = await Promise.all([getSettings(), getMenuCategories(), getCarPages(), getBuilds(), getCollections()]);
  const link = (name: string, path: string, text = "") => `- [${name}](${SITE_URL}${path})${text && `: ${text}`}`;
  const lines = [
    `# ${s.company_name}`, "", `> ${s.footer_description}`, "",
    "- Orders are placed by WhatsApp, phone or Instagram. There is no online payment on the website.", "- Mainly business customers (B2B), and also retail. Partial COD for retail customers.", "- Delivers across India, usually in 7 to 15 days after the order is confirmed.", "- 1 year warranty on every valvetronic exhaust.", "- No returns or refunds, except where the law requires it. Defective or wrong products are exchanged.",
    ...(s.address ? [`- Address: ${s.address.replace(/\s*\n\s*/g, " ")}`] : []), ...(s.phone_number ? [`- Phone: ${formatPhone(s.phone_number)}`] : []), ...(s.email ? [`- Email: ${s.email}`] : []),
    "", "## Products", link("All products", "/products"), ...menu.flatMap((c) => [link(c.name, `/category/${c.slug}`, c.description), ...c.children.map((x) => link(x.name, `/category/${x.slug}`, x.description))]),
    "", "## Plan a build", link("Build Your Car", "/build-your-car", "Choose a car and parts that are listed for it, see an estimate and ask for a quotation"), ...collections.map((c) => link(c.name, `/collections/${c.slug}`, c.tagline)),
    "", "## Shop by car", ...cars.map((c) => link(`${c.name} accessories`, `/cars/${c.slug}`, `${c.ids.length} parts`)),
    ...(builds.length ? ["", "## Real customer cars", ...builds.map((b) => link(b.title, `/garage/${b.slug}`, b.car))] : []),
    "", "## Guides", ...GUIDES.map((g) => link(g.title, `/guides/${g.slug}`, g.description)),
    "", "## Company", link("Wholesale", "/wholesale"), link("About", "/about"), link("Contact", "/contact"), link("FAQs", "/faq"), link("Shipping policy", "/shipping-policy"), link("Return and refund policy", "/return-and-refund-policy"), "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
