export type ContactInfo = { whatsapp: string; instagram: string; phone: string };
export type ContactProduct = { id: string; name: string; slug: string; outOfStock?: boolean; /** Road-use line shown before the customer writes to us. */ notice?: string };
/** A request that is not about one product: its own title and a ready message for WhatsApp. */
export type ContactAsk = { title: string; intro: string; message: string };

export function whatsappUrl(number: string, siteUrl: string, product?: ContactProduct | null, message?: string, car = ""): string {
  const text = message ? message.replace(/(My car \(brand, model, variant, year\): )(?=\n)/, (m) => m + car) : product
    ? `Hello Elite Automotive Concepts, I am interested in ${product.name}.\n\nPlease share the price, availability, vehicle compatibility and delivery details.\n\nMy car (brand, model, variant, year): ${car}\n\nProduct Link: ${siteUrl}/products/${product.slug}`
    : "Hello Elite Automotive Concepts, I would like help finding the right accessory for my car.";
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
/** Opens a direct message in the Instagram app or website. */
export const instagramDmUrl = (username: string) => `https://ig.me/m/${username}`;
export const instagramProfileUrl = (username: string) => `https://www.instagram.com/${username}/`;
export const telUrl = (phone: string) => `tel:${phone}`;

/** Google Maps finds the business listing from its name and address together. */
type Place = { company_name: string; address: string };
const placeQuery = (p: Place) => encodeURIComponent(`${p.company_name}, ${p.address.replace(/\s*\n\s*/g, " ")}`);
export const mapEmbedUrl = (p: Place) => `https://www.google.com/maps?q=${placeQuery(p)}&z=16&output=embed`;
export const mapUrl = (p: Place) => `https://www.google.com/maps/search/?api=1&query=${placeQuery(p)}`;
/** Directions start from wherever the customer is. */
export const directionsUrl = (p: Place) => `https://www.google.com/maps/dir/?api=1&destination=${placeQuery(p)}`;

/** +918587900349 is easier to read and check as +91 85879 00349. */
export const formatPhone = (n: string) => n.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");
