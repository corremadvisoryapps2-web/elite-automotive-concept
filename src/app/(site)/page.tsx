import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Compare } from "@/components/home/compare";
import { EnquiryBar } from "@/components/home/enquiry-bar";
import { Placeholder } from "@/components/home/placeholder";
import { SilentVideo } from "@/components/home/silent-video";
import { SoundPlayer } from "@/components/home/sound-player";
import { ContactBand } from "@/components/site/contact-band";
import { ContactButton } from "@/components/site/contact";
import { EmptyState, Photo, ProductCard, ProductGrid, StockBadge } from "@/components/site/product-card";
import { ReviewItem } from "@/components/site/review-list";
import { SmartLink } from "@/components/site/smart-link";
import { VehicleFinder } from "@/components/site/vehicle-finder";
import { VideoPlayer } from "@/components/site/video";
import { MediaImage } from "@/components/ui/media-image";
import { getCatalogue, getCategories, getFeatured, getHomeMedia, getLatestReviews, getProduct, getSections, getVehicleOptions } from "@/lib/data";
import { SHOW_PLACEHOLDERS } from "@/lib/homepage-draft";
import { fileUrl } from "@/lib/media";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({
  absolute: true, path: "", title: "Elite Automotive Concepts – Imported Car Accessories India",
  description: "Explore imported car accessories, bumpers, body kits, exhausts, steering wheels, spoilers and more at Elite Automotive Concepts. PAN India shipping, assured quality and COD on eligible orders.",
});

// Where each main category sits in the offset photo layout. Extra categories continue the last row.
const TILE = [
  { box: "order-1 col-span-2 -mx-5 sm:-mx-8 lg:mr-[min(-2rem,calc(38rem-50vw))] lg:ml-0 lg:col-start-6 lg:col-end-13 lg:row-span-2 lg:row-start-1", photo: "aspect-4/5 sm:aspect-3/2 lg:aspect-auto lg:h-full lg:min-h-[44rem]", sizes: "(min-width: 1024px) 62vw, 100vw" },
  { box: "order-2 col-span-2 lg:col-start-1 lg:col-end-5 lg:row-span-2 lg:row-start-2", photo: "aspect-3/2 lg:aspect-4/5", sizes: "(min-width: 1024px) 33vw, 100vw" },
  { box: "order-3 lg:col-start-6 lg:col-end-10 lg:row-start-3 lg:mt-6", photo: "aspect-4/5 lg:aspect-4/3", sizes: "(min-width: 1024px) 33vw, 50vw" },
  { box: "order-4 lg:col-start-10 lg:col-end-13 lg:row-start-3 lg:mt-6", photo: "aspect-4/5 lg:aspect-square", sizes: "(min-width: 1024px) 25vw, 50vw" },
];
const MORE = { box: "order-5 lg:col-span-4", photo: "aspect-4/5 lg:aspect-4/3", sizes: "(min-width: 1024px) 33vw, 50vw" };
/** One sentence per line, so short headlines break where they are spoken. */
const Lines = ({ text }: { text: string }) => text.split(/(?<=\.)\s+/).map((w) => <span key={w} className="block">{w} </span>);
const Arrow = () => <ArrowRight className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />;

export default async function HomePage() {
  const [s, { tree }, featured, vehicles, media, reviews, newest] = await Promise.all([getSections("home"), getCategories(), getFeatured(), getVehicleOptions(), getHomeMedia(), getLatestReviews(4), getCatalogue({ isNew: true })]);
  const products = featured.length ? featured : (await getCatalogue({})).products.slice(0, 8);

  // Each product appears once: the spotlight, then new arrivals, then the featured grid.
  const spotlight = s.spotlight && featured[0] ? await getProduct(featured[0].slug) : null;
  const spotPhoto = spotlight?.product_media.filter((m) => m.role === "photo" && m.media?.kind === "image").at(-1)?.media ?? null;
  const arrivals = s.arrivals ? newest.products.filter((p) => p.id !== spotlight?.id).slice(0, 3) : [];
  const rest = products.filter((p) => p.id !== spotlight?.id);
  const fresh = rest.filter((p) => !arrivals.some((a) => a.id === p.id));
  const grid = (fresh.length >= 4 ? fresh : [...fresh, ...rest.filter((p) => !fresh.includes(p))]).slice(0, 8);
  const exhaust = tree.find((c) => c.slug === "exhaust-and-performance");
  const exhausts = s.sound && exhaust ? (await getCatalogue({ category: exhaust.slug })).products.slice(0, 5) : [];
  const soundPhoto = s.sound?.media ?? exhausts[0]?.cover ?? null;
  const reviewVideo = s.reviews?.media && s.reviews.media.kind !== "image" ? s.reviews.media : null;
  const hero = s.hero, pair = media.pairs[0], [lead, ...others] = reviews;

  return (
    <>
      {hero && (
        <section aria-labelledby="hero" className="relative isolate -mt-18 flex min-h-[calc(100svh-5rem)] flex-col justify-end overflow-hidden lg:-mt-20 lg:min-h-[calc(100svh-4.5rem)]">
          <div className="absolute inset-0 -z-10">
            {hero.media?.kind === "image" && <MediaImage media={hero.media} priority alt={hero.media.alt} sizes="(min-width: 1024px) 100vw, 180vw" className="h-[62%] w-full object-cover object-[72%_50%] sm:h-full sm:object-[70%_50%]" />}
            {hero.media?.kind === "video" && <video autoPlay muted loop playsInline poster={hero.media.poster_path ? fileUrl(hero.media.poster_path) : undefined} src={fileUrl(hero.media.path!)} aria-hidden="true" className="size-full object-cover motion-reduce:hidden" />}
            <div className="scrim-hero absolute inset-0" />
          </div>
          <div className="mx-auto w-full max-w-[100rem] px-5 pt-40 pb-8 sm:px-8 lg:pb-12">
            <h1 id="hero" className="font-heading text-[clamp(2.4rem,13.4vw,7rem)] leading-[0.84] font-bold tracking-[-0.015em] whitespace-pre-line uppercase lg:text-[min(9.4vw,18svh)]">{hero.heading}</h1>
            <div className="mt-6 flex flex-col gap-6 lg:mt-8 lg:flex-row lg:items-center lg:justify-between">
              <p className="max-w-md leading-relaxed whitespace-pre-line text-white">{hero.body}</p>
              <div className="grid gap-3 sm:flex">
                <SmartLink href={hero.cta_href} label={hero.cta_label} className="btn btn-primary min-h-14 px-8 text-base" />
                <SmartLink href={hero.cta2_href} label={hero.cta2_label} className="btn btn-enquire min-h-14 bg-midnight/40 px-8 text-base" />
              </div>
            </div>
          </div>
        </section>
      )}

      {s.trust && s.trust.items.length > 0 && (
        <section aria-label="Why customers trust us" className="border-y border-carbon">
          <ul className="mx-auto grid max-w-[100rem] grid-cols-2 gap-x-6 gap-y-2 px-5 py-6 sm:flex sm:flex-wrap sm:justify-between sm:px-8">
            {s.trust.items.map((t) => <li key={t.title} className="font-heading text-lg leading-tight font-semibold tracking-wide text-white uppercase lg:text-xl">{t.title}</li>)}
          </ul>
        </section>
      )}

      {s.collection && tree.length > 0 && (
        <section aria-labelledby="collection" className="overflow-x-clip"><div className="wrap pt-20 pb-20 lg:pt-32 lg:pb-32">
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0">
            <div className="col-span-2 lg:col-start-1 lg:col-end-6 lg:row-start-1 lg:pb-24">
              <h2 id="collection" className="h-display">{s.collection.heading}</h2>
              {s.collection.body && <p className="mt-6 max-w-sm leading-relaxed whitespace-pre-line">{s.collection.body}</p>}
            </div>
            {tree.map((c, i) => {
              const t = TILE[i] ?? MORE, big = i === 0;
              return (
                <article key={c.id} className={`group relative flex flex-col ${t.box}`}>
                  <div className={`overflow-hidden bg-graphite ${t.photo}`}><Photo media={c.media} alt="" sizes={t.sizes} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" /></div>
                  <div className={big ? "absolute inset-x-0 bottom-0 bg-linear-to-t from-midnight to-transparent p-5 pt-28 sm:p-8 sm:pt-32" : "pt-4"}>
                    <h3 className={`flex items-end justify-between gap-3 font-heading leading-[0.95] font-bold uppercase ${big ? "text-5xl lg:text-7xl" : "text-2xl sm:text-3xl"}`}>
                      <Link href={`/category/${c.slug}`} className="after:absolute after:inset-0">{c.name}</Link><Arrow />
                    </h3>
                    {c.children.length > 0 && <p className={`mt-2 text-sm leading-relaxed ${big ? "text-white" : ""}`}>{c.children.slice(0, 4).map((x) => x.name).join(", ")}</p>}
                  </div>
                </article>
              );
            })}
          </div></div>
        </section>
      )}

      {spotlight && (
        <section aria-labelledby="spotlight" className="paper">
          <div className="lg:grid lg:grid-cols-[1.25fr_1fr]">
            <Photo media={spotPhoto} alt={spotPhoto?.alt ?? spotlight.name} sizes="(min-width: 1024px) 56vw, 100vw" className="aspect-square w-full object-cover lg:aspect-auto lg:h-[46rem]" />
            <div className="flex flex-col justify-end px-5 py-12 sm:px-8 lg:px-14 lg:py-16">
              <h2 id="spotlight" className="h-display lg:!text-[clamp(3.5rem,5.6vw,6rem)]">{spotlight.name}</h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed">{spotlight.short_description}</p>
              <StockBadge status={spotlight.stock_status} className="mt-6" />
              <div className="mt-8 grid gap-3 sm:flex">
                <ContactButton product={{ id: spotlight.id, name: spotlight.name, slug: spotlight.slug, outOfStock: spotlight.stock_status === "out_of_stock" }} className="btn btn-primary min-h-14 px-8 text-base">Enquire</ContactButton>
                <Link href={`/products/${spotlight.slug}`} className="btn btn-enquire min-h-14 px-8 text-base">View Details</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {s.featured && (
        <section aria-labelledby="featured" className="paper">
          <div className={`wrap pb-20 lg:pb-32 ${spotlight ? "pt-10 lg:pt-20" : "pt-20 lg:pt-32"}`}>
            <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:mb-14">
              <div><h2 id="featured" className="h-section">{s.featured.heading}</h2>{s.featured.body && <p className="mt-4 max-w-xl leading-relaxed whitespace-pre-line">{s.featured.body}</p>}</div>
              {grid.length > 0 && <SmartLink href={s.featured.cta_href} label={s.featured.cta_label} className="inline-flex min-h-11 items-center self-start font-semibold text-white underline decoration-2 underline-offset-8 hover:text-electric sm:self-auto" />}
            </div>
            {grid.length ? <ProductGrid products={grid} /> : <EmptyState title="Our catalogue is being prepared"><p>New products will appear here soon. Contact our team to ask about a specific accessory.</p><ContactButton /></EmptyState>}
          </div>
        </section>
      )}

      {s.transform && (pair || SHOW_PLACEHOLDERS) && (
        <section aria-labelledby="transform" className="pt-20 lg:pt-32">
          <div className="wrap mb-10 grid gap-4 lg:grid-cols-[2fr_1fr] lg:items-end">
            <h2 id="transform" className="h-display"><Lines text={s.transform.heading} /></h2>
            <p className="leading-relaxed whitespace-pre-line lg:pb-2">{s.transform.body}</p>
          </div>
          {pair ? (
            <figure>
              <Compare label={pair.title || "vehicle"} className="aspect-4/5 sm:aspect-video lg:aspect-auto lg:h-[min(48rem,88svh)]"
                before={<MediaImage media={pair.before!} alt={`Before: ${pair.title || pair.before!.alt}`} sizes="100vw" className="size-full object-cover" />}
                after={<MediaImage media={pair.media} alt={`After: ${pair.title || pair.media.alt}`} sizes="100vw" className="size-full object-cover" />} />
              {(pair.title || pair.description) && <figcaption className="wrap pt-4 text-sm"><span className="font-semibold text-white">{pair.title}</span> {pair.description}</figcaption>}
            </figure>
          ) : (
            <Compare label="placeholder" className="aspect-4/5 sm:aspect-video lg:aspect-auto lg:h-[36rem]"
              before={<Placeholder title="Before photo" className="size-full !justify-center">The car before the upgrade.</Placeholder>}
              after={<div className="flex size-full flex-col items-end justify-center bg-[#2a3139] p-8 text-right"><p className="text-sm font-semibold text-limited">Placeholder. Not shown on the live site.</p><p className="mt-2 font-heading text-3xl font-bold text-white uppercase">After photo</p><p className="mt-2 max-w-xs text-sm">Same car, same angle. Add the pair in Admin, Gallery.</p></div>} />
          )}
        </section>
      )}

      {s.sound && (exhausts.length > 0 || media.sound.length > 0) && (
        <section aria-labelledby="sound" className="pt-20 lg:grid lg:grid-cols-[1.05fr_1fr] lg:pt-32">
          <div className="flex flex-col px-5 sm:px-8 lg:py-16 lg:pr-16 lg:pl-[max(2rem,calc(50vw-38rem))]">
            <h2 id="sound" className="h-display"><Lines text={s.sound.heading} /></h2>
            {s.sound.body && <p className="mt-6 max-w-md leading-relaxed whitespace-pre-line">{s.sound.body}</p>}
            <ul className="mt-10 mb-12 border-t border-carbon lg:mt-auto lg:mb-0 lg:pt-0">
              {exhausts.map((p) => (
                <li key={p.id} className="border-b border-carbon"><Link href={`/products/${p.slug}`} className="group flex min-h-16 items-center justify-between gap-4 py-3 font-heading text-xl leading-tight font-semibold text-white hover:text-electric">{p.name}<Arrow /></Link></li>
              ))}
            </ul>
          </div>
          <Photo media={soundPhoto} alt={soundPhoto?.alt ?? ""} sizes="(min-width: 1024px) 54vw, 100vw" className="aspect-square w-full object-cover lg:aspect-auto lg:h-[52rem]" />
        </section>
      )}
      {s.sound && (media.sound.length > 0 || media.films.length > 0 || SHOW_PLACEHOLDERS) && (
        <section aria-labelledby="clips" className="wrap grid gap-10 pt-20 lg:grid-cols-[minmax(0,1fr)_44rem] lg:items-center lg:gap-16 lg:pt-28">
          <div>
            <h2 id="clips" className="h-section">Hear It Before You Fit It.</h2>
            <p className="mt-5 max-w-sm leading-relaxed">Real cars, real sound. Play a video and turn up your volume.</p>
            {exhaust && <Link href={`/category/${exhaust.slug}`} className="btn btn-outline mt-8">See Exhaust Products</Link>}
          </div>
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
            {[...media.sound, ...media.films].slice(0, 4).map((c, i) => (
              <figure key={c.id} className="min-w-0">
                {c.sound ? <SoundPlayer media={c.media} title={c.title} auto={i === 0} /> : <VideoPlayer media={c.media} title={c.title} className="aspect-4/5 sm:aspect-3/4" />}
                <figcaption className="mt-3 text-sm"><span className="font-semibold text-white">{c.title}</span></figcaption>
              </figure>
            ))}
            {SHOW_PLACEHOLDERS && !media.sound.length && <Placeholder title="Exhaust sound clip" className="aspect-video">A short video of a real exhaust, recorded by you or a customer. Visitors get a large play button, a scrubber and a mute control.</Placeholder>}
            {SHOW_PLACEHOLDERS && !media.films.length && <Placeholder title="Installation video" className="aspect-4/3">A real fitting, start to finish. Upload it or paste a YouTube or Instagram link.</Placeholder>}
          </div>
        </section>
      )}

      {s.finder && (
        <section aria-labelledby="finder" className="mt-20 bg-graphite lg:mt-32">
          <div className="wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:py-28">
            <div><h2 id="finder" className="h-display">{s.finder.heading}</h2>{s.finder.body && <p className="mt-6 max-w-sm leading-relaxed whitespace-pre-line">{s.finder.body}</p>}</div>
            <div className="lg:pt-2">
              {vehicles.length > 0 && <VehicleFinder vehicles={vehicles} categories={tree.map((c) => ({ name: c.name, slug: c.slug }))} cta={s.finder.cta_label || "Find Products"} />}
              <p className="mt-8 leading-relaxed">Can&apos;t see your car? <ContactButton className="font-semibold text-white underline decoration-2 underline-offset-6 hover:text-electric">Tell us the model and year</ContactButton> and we will check what fits.</p>
            </div>
          </div>
        </section>
      )}

      {s.gallery && (media.builds.length > 0 || SHOW_PLACEHOLDERS) && (
        <section aria-labelledby="gallery" className="py-20 lg:py-32">
          <div className="wrap mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div><h2 id="gallery" className="h-display max-w-3xl">{s.gallery.heading}</h2>{s.gallery.body && <p className="mt-6 max-w-xl leading-relaxed whitespace-pre-line">{s.gallery.body}</p>}</div>
            {media.builds.length > 0 && <SmartLink href={s.gallery.cta_href} label={s.gallery.cta_label} className="inline-flex min-h-11 items-center self-start font-semibold whitespace-nowrap text-white underline decoration-2 underline-offset-8 hover:text-electric sm:self-auto" />}
          </div>
          {media.builds.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-6">
              {media.builds.slice(0, 5).map((g, i, all) => {
                const wide = i === 0 || all.length === 2;
                return (
                  <figure key={g.id} className={`relative overflow-hidden bg-graphite ${wide ? "col-span-2 aspect-4/3 lg:col-span-4 lg:row-span-2 lg:aspect-auto lg:min-h-[34rem]" : "aspect-4/5 lg:col-span-2 lg:aspect-4/3"} ${all.length === 1 ? "lg:!col-span-6" : ""} ${all.length === 2 && i === 1 ? "lg:!col-span-2" : ""}`}>
                    <MediaImage media={g.media} alt={g.media.alt || g.title} sizes={wide ? "(min-width: 1024px) 67vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"} className="absolute inset-0 size-full object-cover" />
                    {g.title && <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-midnight/90 to-transparent p-4 pt-14 font-heading text-xl leading-none font-semibold text-white">{g.title}</figcaption>}
                  </figure>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-6">
              <Placeholder title="Customer car" className="col-span-2 min-h-80 lg:col-span-4 lg:row-span-2 lg:min-h-[32rem]">A customer&apos;s own car with your parts fitted, shared with their permission. Add it in Admin, Gallery, under Customer Vehicles.</Placeholder>
              <Placeholder title="Customer car" className="min-h-60 lg:col-span-2">A second build.</Placeholder>
              <Placeholder title="Detail shot" className="min-h-60 lg:col-span-2">A close-up of the fitted part.</Placeholder>
            </div>
          )}
        </section>
      )}

      {s.arrivals && arrivals.length > 0 && (
        <section aria-labelledby="arrivals" className="paper">
          <div className="wrap py-20 lg:grid lg:grid-cols-4 lg:gap-x-6 lg:py-32">
            <div className="mb-10 flex flex-col items-start justify-between gap-6 lg:mb-0">
              <h2 id="arrivals" className="h-display lg:!text-[clamp(3.5rem,5.2vw,5rem)]">{s.arrivals.heading}</h2>
              <SmartLink href={s.arrivals.cta_href} label={s.arrivals.cta_label} className="inline-flex min-h-11 items-center font-semibold text-white underline decoration-2 underline-offset-8 hover:text-electric" />
            </div>
            <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:col-span-3 lg:items-start">
              {arrivals.map((p, i) => <li key={p.id} className={`w-[72vw] shrink-0 snap-center sm:w-auto ${["", "lg:pt-24", "lg:pt-48"][i]}`}><ProductCard product={p} /></li>)}
            </ul>
          </div>
        </section>
      )}

      {s.reviews && (lead || s.reviews.items.length > 0 || reviewVideo || SHOW_PLACEHOLDERS) && (
        <section aria-labelledby="reviews" className="wrap py-20 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <div><h2 id="reviews" className="h-display">{s.reviews.heading}</h2>{s.reviews.body && <p className="mt-6 max-w-sm leading-relaxed whitespace-pre-line">{s.reviews.body}</p>}</div>
            <div className="min-w-0">
              {s.reviews.items.length > 0 && (
                <div className={lead ? "mb-14" : ""}>
                  {s.reviews.items.map((x) => <p key={x.title} className="flex flex-wrap items-end gap-x-6 gap-y-3"><span className="font-heading text-[clamp(7rem,15vw,13rem)] leading-[0.76] font-bold text-white">{x.title}</span><span className="max-w-52 text-lg leading-snug">{x.text}</span></p>)}
                  <SmartLink href={s.reviews.cta_href} label={s.reviews.cta_label} className="btn btn-enquire mt-10 min-h-14 px-8 text-base" />
                </div>
              )}
              {reviewVideo && <div className={`mt-12 ${lead ? "mb-14" : ""}`}><SilentVideo media={reviewVideo} title={reviewVideo.title || "Customer reviews"} /></div>}
              {lead ? <><ReviewItem review={lead} lead /><div className="mt-10">{others.map((r) => <ReviewItem key={r.id} review={r} />)}</div></>
                : SHOW_PLACEHOLDERS && !reviewVideo && <Placeholder title="Customer reviews" className="mt-14 min-h-60">The first review you approve appears here in large type. Only real reviews from your customers are ever shown.</Placeholder>}
            </div>
          </div>
        </section>
      )}

      <ContactBand section={s.contact} />
      <EnquiryBar />
    </>
  );
}
