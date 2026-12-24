import type { Metadata } from "next";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { ContactButton } from "@/components/site/contact";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { EmptyState } from "@/components/site/product-card";
import { getGallery, getGalleryCategories } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Gallery", path: "/gallery", description: "Product demonstrations, installation videos, exhaust sound previews and before-and-after transformations from Elite Automotive Concepts." });

export default async function GalleryPage() {
  const [items, categories] = await Promise.all([getGallery(), getGalleryCategories()]);
  return (
    <>
      <Breadcrumbs trail={[{ name: "Gallery", href: "/gallery" }]} />
      <PageIntro title="Gallery" text="Product demonstrations, installations, exhaust sound previews and transformations." />
      <div className="wrap pb-20">{items.length ? <GalleryGrid items={items} categories={categories} /> : <EmptyState title="Our gallery is being prepared"><p>Photos and videos of our products and customer cars will appear here soon. Want to see a product now? Ask our team for pictures.</p><ContactButton /></EmptyState>}</div>
    </>
  );
}
