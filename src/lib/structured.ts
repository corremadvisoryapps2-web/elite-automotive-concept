import "server-only";
import { formatYears, formatPrice, plainText, truncate } from "./format";
import { compliance } from "./compliance";
import { instagramProfileUrl, mapUrl } from "./contact";
import type { ProductDetail } from "./data";
import { SITE_URL } from "./env";
import type { Settings } from "./types";
import type { Question } from "@/content/guides";

/** Tells search engines and AI assistants who the business is. Empty details are left out. */
export function businessData(s: Settings) {
  const social = (s.social_links as { url: string }[]).map((l) => l.url).filter((u) => !/google\.[a-z.]+\/maps|maps\.app/.test(u));
  const sameAs = [...(s.instagram_username ? [instagramProfileUrl(s.instagram_username)] : []), ...social];
  const pin = /\b\d{6}\b/.exec(s.address)?.[0], delhi = /new delhi/i.test(s.address);
  const street = s.address.replace(/\s*\n\s*/g, " ").replace(/,?\s*New Delhi.*$/i, "").trim();
  return {
    "@context": "https://schema.org", "@graph": [
      {
        "@type": ["AutoPartsStore", "Organization"], "@id": `${SITE_URL}/#business`, name: s.company_name, url: SITE_URL, logo: `${SITE_URL}/brand/logo.png`, image: `${SITE_URL}/brand/share.jpg`, description: s.footer_description,
        ...(sameAs.length ? { sameAs } : {}), ...(s.email ? { email: s.email } : {}), ...(s.phone_number ? { telephone: s.phone_number } : {}),
        ...(s.address ? { address: { "@type": "PostalAddress", streetAddress: street, ...(delhi ? { addressLocality: "New Delhi", addressRegion: "Delhi" } : {}), ...(pin ? { postalCode: pin } : {}), addressCountry: "IN" }, hasMap: mapUrl(s) } : {}),
        areaServed: { "@type": "Country", name: "India" }, currenciesAccepted: "INR",
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: s.company_name, url: SITE_URL, inLanguage: "en-IN", publisher: { "@id": `${SITE_URL}/#business` } },
    ],
  };
}

/** Matches the published Return and Refund Policy: no returns, exchange only for defective or wrong products. */
export const returnPolicy = { "@type": "MerchantReturnPolicy", applicableCountry: "IN", returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted", merchantReturnLink: `${SITE_URL}/return-and-refund-policy` };

export const questionData = (list: readonly (readonly [string, string])[]) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text: plainText(text) } })) });

const years = (c: ProductDetail["product_compatibility"][number]) => formatYears(c.year_from ?? c.car_models?.year_from ?? null, c.year_to ?? c.car_models?.year_to ?? null);
/** "Volkswagen Polo (2011 to 2018) and Skoda Slavia" */
export function carsOf(p: ProductDetail) {
  const byCar = new Map<string, string[]>();
  for (const c of p.product_compatibility) { const name = `${c.car_brands.name} ${c.car_models?.name ?? "cars"}`, y = years({ ...c, car_models: null } as typeof c); byCar.set(name, [...(byCar.get(name) ?? []), ...(y ? [y] : [])]); }
  const list = [...byCar].map(([name, y]) => (y.length ? `${name} (${y.sort().join(" and ")})` : name));
  return list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0] ?? "";
}

/** Titles and descriptions for Google when the owner has not written them in the admin panel. */
export const productTitle = (p: ProductDetail) => (p.display_price !== null && p.name.length < 50 ? `${p.name} Price in India` : p.name.length > 46 || p.name.includes(",") ? p.name : `${p.name} in India`);
export const productDescription = (p: ProductDetail) => {
  const price = p.display_sale_price ?? p.display_price;
  return truncate(p.short_description || plainText(p.description), 130) + `${price !== null ? ` ${p.price_is_from ? "From " : ""}${formatPrice(Number(price))}.` : ""} Ships across India.`;
};

/** Real questions customers ask, answered only from what is saved for this product. */
export function productQuestions(p: ProductDetail, category = ""): Question[] {
  const status = compliance(p, category, "").status;
  const cars = carsOf(p), price = p.display_sale_price ?? p.display_price, box = p.package_contents.split("\n").filter((l) => /^- /.test(l)).map((l) => l.slice(2).trim());
  return [
    [`Which cars does the ${p.name} fit?`, p.is_universal
      ? `It is a universal part${cars ? `, and it is also listed for the ${cars}` : ""}. Universal parts can need trimming or an adapter, so share your car's brand, model, variant and year with our team before you order.`
      : cars ? `It is listed for the ${cars}. Variants can differ, so confirm your model year with our team before you order.` : "Share your car's brand, model, variant and year with our team, and we will confirm the fit before you order."],
    price !== null
      ? [`What is the price of the ${p.name} in India?`, `${p.price_is_from ? `The price starts from ${formatPrice(Number(price))}. The final price depends on your car.` : `The current price is ${formatPrice(Number(price))}.`} ${p.installation_cost ? `Fitting: ${p.installation_cost}.` : "Fitting is not included."} Shipping depends on the size of the product and your location. Our team tells you the charge before you confirm the order.`]
      : [`How do I get the price of the ${p.name}?`, "Press Contact Us on this page and send us a WhatsApp message with your car's details. We reply with the current price and the shipping charge."],
    ...(box.length > 1 ? [["What comes in the box?", `${box.join(", ")}.`] as Question] : []),
    ...(p.warranty_info ? [["Is there a warranty?", p.warranty_info] as Question] : []),
    ...(status ? [[`Is the ${p.name} road legal in India?`, { approved: `It is listed as road-use approved. ${p.road_use_evidence}`, track_only: "It is sold for motorsport and track use only, and not for public roads.", not_verified: "We have not verified a road-use approval for this product, so we do not call it road legal. It depends on your car and the rules that apply to it. Ask your RTO before fitting." }[status]] as Question] : []),
    ["How long does delivery take?", `Delivery across India usually takes 7 to 15 days after your order is confirmed.${p.cod_available ? " Retail customers can use partial COD." : ""} See our [Shipping Policy](/shipping-policy).`],
  ];
}
