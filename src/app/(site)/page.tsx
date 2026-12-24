import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ContactBand } from "@/components/site/contact-band";
import { ContactButton } from "@/components/site/contact";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { EmptyState, Photo, ProductGrid } from "@/components/site/product-card";
import { ReviewItem } from "@/components/site/review-list";
import { SmartLink } from "@/components/site/smart-link";
import { VehicleFinder } from "@/components/site/vehicle-finder";
import { ItemIcon } from "@/components/ui/icons";
import { MediaImage } from "@/components/ui/media-image";
import { getCatalogue, getCategories, getFeatured, getGallery, getLatestReviews, getSections, getVehicleOptions } from "@/lib/data";
import { fileUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";
import type { Section } from "@/lib/types";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({
  absolute: true, path: "", title: "Elite Automotive Concepts – Imported Car Accessories India",
  description: "Explore imported car accessories, bumpers, body kits, exhausts, steering wheels, spoilers and more at Elite Automotive Concepts. PAN India shipping, assured quality and COD on eligible orders.",
});

const Intro = ({ s, id, className = "mb-10" }: { s: Section; id: string; className?: string }) => (
  <div className={`max-w-2xl ${className}`}>
    <h2 id={id} className="h-section">{s.heading}</h2>
    {s.body && <p className="mt-4 leading-relaxed whitespace-pre-line">{s.body}</p>}
  </div>
);

export default async function HomePage() {
  const [s, { tree }, featured, vehicles, gallery, reviews] = await Promise.all([getSections("home"), getCategories(), getFeatured(), getVehicleOptions(), getGallery(6), getLatestReviews()]);
  const products = featured.length ? featured : (await getCatalogue({})).products.slice(0, 8);
  const hero = s.hero;
  return (
    <>
      {hero && (
        <section aria-labelledby="hero" className="relative isolate overflow-hidden">
          <div className="absolute inset-0 -z-10">
            {hero.media?.kind === "image" && <MediaImage media={hero.media} priority alt="" sizes="100vw" className="size-full object-cover object-[78%_top] sm:object-center" />}
            {hero.media?.kind === "video" && <video autoPlay muted loop playsInline poster={hero.media.poster_path ? fileUrl(hero.media.poster_path) : undefined} src={fileUrl(hero.media.path!)} aria-hidden="true" className="size-full object-cover motion-reduce:hidden" />}
            <div className="scrim-y absolute inset-0 sm:hidden" /><div className="scrim-x absolute inset-0 hidden sm:block" />
          </div>
          <div className="wrap flex min-h-[calc(100svh-9rem)] flex-col justify-end pt-64 pb-14 sm:min-h-[min(46rem,calc(100svh-7.5rem))] sm:justify-center sm:py-20">
            <h1 id="hero" className="font-display text-[1.7rem] leading-tight font-bold whitespace-pre-line xs:text-4xl sm:text-5xl lg:text-6xl">{hero.heading}</h1>
            <div className="chevron mt-5 -ml-6 sm:mt-7" aria-hidden="true" />
            <div className="mt-5 max-w-xl space-y-3 leading-relaxed sm:text-lg">{hero.body.split(/\n{2,}/).map((p) => <p key={p}>{p}</p>)}</div>
            <div className="mt-8 flex flex-col gap-3 xs:flex-row">
              <SmartLink href={hero.cta_href} label={hero.cta_label} className="btn btn-primary min-h-13 px-7 text-base" />
              <SmartLink href={hero.cta2_href} label={hero.cta2_label} className="btn btn-outline min-h-13 bg-midnight/60 px-7 text-base" />
            </div>
          </div>
        </section>
      )}

      {s.trust && s.trust.items.length > 0 && (
        <section aria-label="Why customers trust us" className="border-y border-carbon bg-graphite">
          <ul className="wrap grid grid-cols-2 gap-x-6 gap-y-5 py-7 sm:grid-cols-3 lg:grid-cols-5">
            {s.trust.items.map((t) => <li key={t.title} className="flex items-center gap-3 font-heading text-lg leading-tight font-semibold text-white"><ItemIcon name={t.icon} className="size-7 shrink-0 text-electric" />{t.title}</li>)}
          </ul>
        </section>
      )}

      {s.collection && tree.length > 0 && (
        <section aria-labelledby="collection" className="wrap section">
          <Intro s={s.collection} id="collection" />
          <div className="grid gap-5 md:grid-cols-2">
            {tree.map((c) => (
              <article key={c.id} className="group relative isolate flex min-h-112 flex-col justify-end overflow-hidden rounded-(--radius-card) border border-carbon p-6 transition-colors hover:border-electric sm:p-8 lg:min-h-96">
                <Photo media={c.media} alt="" sizes="(min-width: 768px) 50vw, 100vw" className="absolute inset-x-0 top-0 -z-20 h-3/5 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] lg:right-0 lg:left-auto lg:h-full lg:w-3/4" />
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-midnight from-40% to-transparent to-75% lg:bg-linear-to-r lg:from-25%" />
                <h3 className="font-heading text-3xl leading-none font-bold sm:text-4xl lg:max-w-72">{c.name}</h3>
                <p className="mt-3 leading-relaxed lg:max-w-72">{c.description}</p>
                <Link href={`/category/${c.slug}`} className="mt-5 inline-flex min-h-11 items-center gap-2 self-start font-semibold text-electric after:absolute after:inset-0">
                  {c.cta_label || `Explore ${c.name}`}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {s.featured && (
        <section aria-labelledby="featured" className="border-t border-carbon bg-linear-to-b from-graphite/60 to-midnight">
          <div className="wrap section">
            <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <Intro s={s.featured} id="featured" className="" />
              {products.length > 0 && <SmartLink href={s.featured.cta_href} label={s.featured.cta_label} className="btn btn-outline shrink-0 self-start lg:self-auto" />}
            </div>
            {products.length ? <ProductGrid products={products} /> : <EmptyState title="Our catalogue is being prepared"><p>New products will appear here soon. Contact our team to ask about a specific accessory.</p><ContactButton /></EmptyState>}
          </div>
        </section>
      )}

      {s.finder && (
        <section aria-labelledby="finder" className="border-y border-carbon bg-graphite">
          <div className="wrap section">
            <Intro s={s.finder} id="finder" className="mb-8" />
            {vehicles.length ? <VehicleFinder vehicles={vehicles} categories={tree.map((c) => ({ name: c.name, slug: c.slug }))} cta={s.finder.cta_label || "Find Products"} />
              : <div className="space-y-5"><p className="max-w-2xl">Vehicle details are being confirmed product by product. Until then, tell our team your car&apos;s brand, model, variant and year and we will check what fits.</p><ContactButton>Ask about your car</ContactButton></div>}
          </div>
        </section>
      )}

      {s.why && (
        <section aria-labelledby="why" className="wrap section">
          <Intro s={s.why} id="why" />
          <ul className="grid gap-px overflow-hidden rounded-(--radius-card) border border-carbon bg-carbon sm:grid-cols-2 lg:grid-cols-3">
            {s.why.items.map((f) => (
              <li key={f.title} className="bg-midnight p-6 sm:p-8">
                <ItemIcon name={f.icon} className="size-8 text-electric" />
                <h3 className="mt-5 font-heading text-2xl leading-tight font-bold">{f.title}</h3>
                <p className="mt-2 leading-relaxed">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {s.gallery && (
        <section aria-labelledby="gallery" className="border-t border-carbon bg-graphite">
          <div className="wrap section">
            <Intro s={s.gallery} id="gallery" />
            {gallery.length ? <GalleryGrid items={gallery} /> : <p className="card bg-midnight p-6">Photos and videos are on their way. Follow along here as we add product demonstrations and transformations.</p>}
            <SmartLink href={s.gallery.cta_href} label={s.gallery.cta_label} className="btn btn-outline mt-10" />
          </div>
        </section>
      )}

      {s.reviews && (
        <section aria-labelledby="reviews" className="wrap section">
          <Intro s={s.reviews} id="reviews" />
          {reviews.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{reviews.map((r) => <ReviewItem key={r.id} review={r} />)}</div>
            : <EmptyState title="No reviews yet"><p>Bought something from us? Open the product page and be the first to share your experience.</p><Link href="/products" className="btn btn-outline">Browse products</Link></EmptyState>}
        </section>
      )}

      <ContactBand section={s.contact} />
    </>
  );
}
