import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { EnquiryBar } from "@/components/home/enquiry-bar";
import { GiftWrap } from "@/components/home/gift-wrap";
import { HeroSlides, type HeroSlide } from "@/components/home/hero-slides";
import { PhotoSlider, type Slide } from "@/components/home/photo-slider";
import { SilentVideo } from "@/components/home/silent-video";
import { ExhaustClips } from "@/components/home/exhaust-clips";
import { ContactBand } from "@/components/site/contact-band";
import { ContactButton } from "@/components/site/contact";
import { EmptyState, Photo, ProductCard, ProductGrid, StockBadge } from "@/components/site/product-card";
import { InstagramLink } from "@/components/site/instagram-link";
import { LocationMap } from "@/components/site/location";
import { ReviewItem } from "@/components/site/review-list";
import { SmartLink } from "@/components/site/smart-link";
import { InstagramIcon } from "@/components/ui/icons";
import { MediaImage } from "@/components/ui/media-image";
import { getCatalogue, getCategories, getFeatured, getExhaustClips, getLatestReviews, getProduct, getSections, getSettings, getValvetronic } from "@/lib/data";
import { fileUrl } from "@/lib/media";
import type { Section } from "@/lib/types";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({
  absolute: true, path: "", title: "Elite Automotive Concepts – Imported Car Accessories India",
  description: "Explore imported car accessories, bumpers, body kits, exhausts, steering wheels, spoilers and more at Elite Automotive Concepts. PAN India shipping, assured quality and partial COD for retail customers.",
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

/** Words and buttons of one slide on the first screen. The background is passed in. */
function HeroText({ section: s, main, children }: { section: Section; main?: boolean; children: React.ReactNode }) {
  const H = main ? "h1" : "h2";
  return (
    <>
      {children}
      <div className="mx-auto w-full max-w-[100rem] px-5 pt-40 pb-16 sm:px-8 lg:pb-20">
        <H className="font-heading text-[clamp(2.4rem,13.4vw,7rem)] leading-[0.84] font-bold tracking-[-0.015em] whitespace-pre-line uppercase lg:text-[min(9.4vw,18svh)]">{s.heading}</H>
        <div className="mt-6 flex flex-col gap-6 lg:mt-8 lg:flex-row lg:items-center lg:justify-between">
          <p className={`max-w-md whitespace-pre-line text-white ${main ? "leading-relaxed" : "text-xl font-medium lg:text-2xl"}`}>{s.body}</p>
          <div className="grid gap-3 sm:flex">
            <SmartLink href={s.cta_href} label={s.cta_label} className="btn btn-primary min-h-14 px-8 text-base" />
            <SmartLink href={s.cta2_href} label={s.cta2_label} className="btn btn-enquire min-h-14 bg-midnight/40 px-8 text-base" />
          </div>
        </div>
      </div>
    </>
  );
}

export default async function HomePage() {
  const [s, { tree }, featured, clips, reviews, newest, settings] = await Promise.all([getSections("home"), getCategories(), getFeatured(), getExhaustClips(), getLatestReviews(4), getCatalogue({ isNew: true }), getSettings()]);
  const instagram = settings.instagram_username;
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
  const valvetronic = s.valvetronic ? await getValvetronic() : [];
  const valveSlides: Slide[] = [
    ...(s.valvetronic?.media ? [{ id: "main", media: s.valvetronic.media }] : []),
    ...valvetronic.flatMap((p) => (p.cover ? [{ id: p.id, media: p.cover, name: p.name, href: `/products/${p.slug}` }] : [])),
  ];
  const soundPhoto = s.sound?.media ?? exhausts[0]?.cover ?? null;
  const reviewVideo = s.reviews?.media && s.reviews.media.kind !== "image" ? s.reviews.media : null;
  const hero = s.hero, gift = s.hero_gift, warranty = s.hero_warranty, [lead, ...others] = reviews;
  const heroSlides: HeroSlide[] = [
    ...(hero ? [{ key: "hero", label: "Main banner", content: (
      <HeroText section={hero} main>
        <div className="absolute inset-0 -z-10">
          {hero.media?.kind === "image" && <MediaImage media={hero.media} priority alt={hero.media.alt} sizes="(min-width: 1024px) 100vw, 180vw" className="h-[62%] w-full object-cover object-[72%_50%] sm:h-full sm:object-[70%_50%]" />}
          {hero.media?.kind === "video" && <video autoPlay muted loop playsInline poster={hero.media.poster_path ? fileUrl(hero.media.poster_path) : undefined} src={fileUrl(hero.media.path!)} aria-hidden="true" className="size-full object-cover motion-reduce:hidden" />}
          <div className="scrim-hero absolute inset-0" />
        </div>
      </HeroText>
    ) }] : []),
    ...(gift ? [{ key: "gift", label: "Free gift", content: <HeroText section={gift}><GiftWrap /></HeroText> }] : []),
    ...(warranty ? [{ key: "warranty", label: "Warranty", content: (
      <HeroText section={warranty}>
        <div className="absolute inset-0 -z-10">
          {warranty.media && <div className="absolute inset-x-0 top-0 h-[62%] lg:left-auto lg:h-full lg:w-[58%]"><Photo media={warranty.media} alt={warranty.media.alt} sizes="(min-width: 1024px) 58vw, 100vw" className="size-full object-cover object-[50%_55%] lg:object-[50%_70%]" /><div className="absolute inset-0 bg-[linear-gradient(0deg,#050505,#050505b3_22%,transparent_55%),linear-gradient(180deg,#050505d9,transparent_8rem)] lg:bg-[linear-gradient(90deg,#050505,transparent_55%),linear-gradient(180deg,#050505b3,transparent_8rem)]" /></div>}
          <div className="scrim-hero absolute inset-0" />
        </div>
      </HeroText>
    ) }] : []),
  ];

  return (
    <>
      {heroSlides.length > 0 && <HeroSlides slides={heroSlides} />}

      {s.trust && s.trust.items.length > 0 && (
        <section aria-label="Why customers trust us" className="border-y border-carbon">
          <ul className="mx-auto grid max-w-[100rem] grid-cols-2 gap-x-6 gap-y-2 px-5 py-6 sm:flex sm:flex-wrap sm:justify-between sm:px-8">
            {s.trust.items.map((t) => <li key={t.title} className="font-heading text-lg leading-tight font-semibold tracking-wide text-white uppercase lg:text-xl">{t.title}</li>)}
          </ul>
        </section>
      )}

      {s.instagram && instagram && (
        <section aria-labelledby="instagram" className="bg-metallic">
          <div className="mx-auto flex max-w-[100rem] flex-col gap-7 px-5 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:py-14">
            <div className="min-w-0">
              {s.instagram.body && <p className="mb-3 flex items-center gap-2.5 text-lg font-semibold text-white"><InstagramIcon className="size-6 shrink-0" />{s.instagram.body}</p>}
              <h2 id="instagram" className="h-display">{s.instagram.heading || "Instagram"}</h2>
              <InstagramLink className="mt-3 inline-flex min-h-11 items-center text-lg font-medium break-all text-white underline underline-offset-4 sm:text-xl">@{instagram}</InstagramLink>
            </div>
            <InstagramLink className="btn min-h-14 shrink-0 bg-[#fff] px-8 text-base text-midnight hover:bg-midnight hover:text-[#fff]">Open Instagram<ArrowRight className="size-5" aria-hidden="true" /></InstagramLink>
          </div>
        </section>
      )}

      {s.valvetronic && valveSlides.length > 0 && (
        <section aria-labelledby="valvetronic" className="paper">
          <div className="lg:grid lg:grid-cols-[1.15fr_1fr]">
            <PhotoSlider label="Valvetronic exhausts" slides={valveSlides} className="aspect-square w-full sm:aspect-[4/3] lg:aspect-auto lg:h-[clamp(38rem,42vw,50rem)]" />
            <div className="flex flex-col justify-center px-5 py-12 sm:px-8 lg:px-14">
              <h2 id="valvetronic" className="h-display lg:!text-[clamp(3.5rem,5.6vw,6rem)]">{s.valvetronic.heading}</h2>
              {s.valvetronic.body && <p className="mt-6 max-w-md text-lg leading-relaxed whitespace-pre-line">{s.valvetronic.body}</p>}
              <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
                <SmartLink href={s.valvetronic.cta_href} label={s.valvetronic.cta_label} className="btn btn-primary min-h-14 px-8 text-base" />
                <ContactButton className="btn btn-enquire min-h-14 px-8 text-base">Enquire</ContactButton>
              </div>
            </div>
          </div>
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

      {s.sound && (exhausts.length > 0 || clips.length > 0) && (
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
      {s.sound && clips.length > 0 && (
        <section aria-labelledby="clips" className="py-20 lg:py-32">
          <ExhaustClips clips={clips} link={exhaust && <Link href={`/category/${exhaust.slug}`} className="btn btn-outline">See Exhaust Products</Link>}>
            <h2 id="clips" className="h-display">Hear It Before You Fit It.</h2>
            <p className="mt-6 max-w-sm leading-relaxed">Real cars, real sound. Turn up your volume.</p>
          </ExhaustClips>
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

      {s.reviews && (lead || s.reviews.items.length > 0 || reviewVideo) && (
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
                : null}
            </div>
          </div>
        </section>
      )}

      <ContactBand section={s.contact} />
      <LocationMap settings={settings} />
      <EnquiryBar />
    </>
  );
}
