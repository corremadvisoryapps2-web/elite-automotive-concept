import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductViewTracker } from "@/components/site/analytics";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { JsonLd } from "@/components/site/json-ld";
import { ProductGrid } from "@/components/site/product-card";
import { ProductDetailView } from "@/components/site/product-detail";
import { RecentlyViewed } from "@/components/site/recently-viewed";
import { getBuild, getCategories, getProduct, getProductReviews, getRelated, getSettings, type ProductDetail } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { plainText, truncate } from "@/lib/format";
import { imageUrl, thumbUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";
import { productDescription, productQuestions, productTitle, returnPolicy } from "@/lib/structured";
import { ValveExplainer } from "@/components/site/valve-explainer";
import { hasValve } from "@/lib/compliance";
import { HelpSection } from "@/components/site/questions";
import { CATEGORY_HELP } from "@/content/categories";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = () => [];          // built on first visit, then cached

const photosOf = (p: ProductDetail) => p.product_media.filter((m) => m.media?.kind === "image").map((m) => m.media);
const absolute = (url: string) => (url.startsWith("/") ? SITE_URL + url : url);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const [cover] = photosOf(p);
  return pageMeta({ title: p.seo_title || productTitle(p), description: p.seo_description || productDescription(p), path: `/products/${p.slug}`, image: cover ? { url: imageUrl(cover, 960), alt: cover.alt || p.name } : null });
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [{ byId }, settings, reviews, related, build] = await Promise.all([getCategories(), getSettings(), getProductReviews(p.id), getRelated(p, 8), getBuild(p)]);
  const category = p.category_id ? byId.get(p.category_id) : undefined;
  const parent = category?.parent_id ? byId.get(category.parent_id) : undefined;
  const similar = related.filter((r) => !build.some((b) => b.id === r.id)).slice(0, 4);
  const hasPrice = p.display_price !== null;
  return (
    <>
      <Breadcrumbs trail={[...[parent, category].filter((c) => !!c).map((c) => ({ name: c.name, href: `/category/${c.slug}` })), { name: p.name, href: `/products/${p.slug}` }]} />
      <ProductDetailView product={p} categoryName={category?.name ?? ""} category={category?.slug} settings={settings} reviews={reviews} />
      {hasValve(category?.slug ?? "") && <ValveExplainer />}
      <HelpSection id="questions" title="Questions About This Product" faqs={productQuestions(p, category?.slug)} guides={CATEGORY_HELP[category?.slug ?? ""]?.guides} />
      {build.length > 0 && <section aria-labelledby="build" className="paper"><div className="wrap py-14 lg:py-20"><h2 id="build" className="h-section">Complete Your Build.</h2><p className="mt-3 mb-8">More parts for the same car. Contact our team to confirm the fit.</p><ProductGrid products={build} /></div></section>}
      {similar.length > 0 && <section aria-labelledby="related" className="border-t border-carbon bg-graphite/50"><div className="wrap py-14"><h2 id="related" className="mb-8 font-heading text-3xl font-bold">Similar products</h2><ProductGrid products={similar} /></div></section>}
      <RecentlyViewed current={{ slug: p.slug, name: p.name, photo: thumbUrl(photosOf(p)[0], 300) }} />
      <ProductViewTracker id={p.id} />
      {/* Product data is published only when there is a real price or real approved reviews to back it up. */}
      {(hasPrice || p.rating_count > 0) && (
        <JsonLd data={{
          "@context": "https://schema.org", "@type": "Product", "@id": `${SITE_URL}/products/${p.slug}#product`, name: p.name, sku: p.sku, description: truncate(plainText(`${p.short_description} ${p.description}`), 1000), image: photosOf(p).slice(0, 5).map((m) => absolute(imageUrl(m, 1600))), url: `${SITE_URL}/products/${p.slug}`,
          ...(category ? { category: category.name } : {}), ...(p.material ? { material: p.material } : {}), ...(p.colour ? { color: p.colour } : {}),
          ...(p.rating_count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: Number(p.rating_avg), reviewCount: p.rating_count } } : {}),
          ...(hasPrice ? { offers: { ...(p.price_is_from ? { "@type": "AggregateOffer", lowPrice: Number(p.display_sale_price ?? p.display_price) } : { "@type": "Offer", price: Number(p.display_sale_price ?? p.display_price) }), priceCurrency: "INR", itemCondition: "https://schema.org/NewCondition", seller: { "@id": `${SITE_URL}/#business` }, hasMerchantReturnPolicy: returnPolicy, url: `${SITE_URL}/products/${p.slug}`, availability: `https://schema.org/${{ in_stock: "InStock", limited_stock: "LimitedAvailability", out_of_stock: "OutOfStock" }[p.stock_status]}` } } : {}),
        }} />
      )}
    </>
  );
}
