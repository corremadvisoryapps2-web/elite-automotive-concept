export type ContactInfo = { whatsapp: string; instagram: string; phone: string };
export type ContactProduct = { id: string; name: string; slug: string; outOfStock?: boolean };

export function whatsappUrl(number: string, siteUrl: string, product?: ContactProduct | null): string {
  const text = product
    ? `Hello Elite Automotive Concepts, I am interested in ${product.name}.\n\nPlease share the price, availability, vehicle compatibility and delivery details.\n\nProduct Link: ${siteUrl}/products/${product.slug}`
    : "Hello Elite Automotive Concepts, I would like help finding the right accessory for my car.";
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
/** Opens a direct message in the Instagram app or website. */
export const instagramDmUrl = (username: string) => `https://ig.me/m/${username}`;
export const instagramProfileUrl = (username: string) => `https://www.instagram.com/${username}/`;
export const telUrl = (phone: string) => `tel:${phone}`;
