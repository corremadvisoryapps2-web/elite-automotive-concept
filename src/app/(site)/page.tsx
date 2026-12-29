import type { Metadata } from "next";
import { ArrowRight, Gift } from "lucide-react";
import Link from "next/link";
import { Compare } from "@/components/home/compare";
import { CarStudio } from "@/components/home/car-studio";
import { FindYourFit } from "@/components/home/find-your-fit";
import { Spotlight, type SpotlightProduct } from "@/components/home/spotlight";
import { ExploreMachine, type MachinePart } from "@/components/machine/explore";
import { PARTS } from "@/components/machine/parts";
import { EnquiryBar } from "@/components/home/enquiry-bar";
import { CollectionIndex } from "@/components/site/collection-index";
import { Story, type Chapter } from "@/components/home/story";
import { SilentVideo } from "@/components/home/silent-video";
import { ExhaustClips } from "@/components/home/exhaust-clips";
import { RoadUseNote } from "@/components/site/compliance";
import { ContactBand } from "@/components/site/contact-band";
import { ContactButton } from "@/components/site/contact";
import { BuildCard, ShareCarButton } from "@/components/site/garage";
import { EmptyState, Photo, ProductCard, ProductGrid } from "@/components/site/product-card";
import { InstagramLink } from "@/components/site/instagram-link";
import { LocationMap } from "@/components/site/location";
import { ReviewItem } from "@/components/site/review-list";
import { SmartLink } from "@/components/site/smart-link";
import { InstagramIcon } from "@/components/ui/icons";
import { MediaImage } from "@/components/ui/media-image";
import { getBuilds, getCatalogue, getCollections, getMenuCategories, getFeatured, getExhaustClips, getLatestReviews, getMedia, getProduct, getStudioProducts, getVehicleOptions, getSections, getSettings } from "@/lib/data";
import { studioMode } from "@/lib/ai-image";
import { fileUrl, thumbUrl } from "@/lib/media";
import type { Media, Section } from "@/lib/types";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({
  absolute: true, path: "", title: "Elite Automotive Concepts – Imported Car Accessories India",
  description: "Explore imported car accessories, bumpers, body kits, exhausts, steering wheels, spoilers and more at Elite Automotive Concepts. PAN India shipping, help with fitment and partial COD for retail customers.",
});

/** First-screen photos with a matching cut-out of the car, so the headline can pass behind it. */
const CUTOUT: Record<string, string> = { "/catalogue/urus-hero": "/catalogue/urus-hero-front.webp" };
const Arrow = () => <ArrowRight className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />;

/** Words and buttons of the first screen. The background is passed in. */
function HeroText({ section: s, layered, children }: { section: Section; /** Puts the first line behind the car on wide screens. */ layered?: boolean; children: React.ReactNode }) {
  const [first, ...others] = s.heading.split("\n");
  return (
    <>
      {children}
      <div className="mx-auto w-full max-w-[100rem] px-5 pt-40 pb-8 sm:px-8 flat:pt-22 flat:pb-5 lg:pb-12">
        <h1 className="font-heading text-[clamp(2.4rem,13.4vw,7rem)] leading-[0.84] font-bold tracking-[-0.015em] whitespace-pre-line uppercase flat:text-[20svh] lg:text-[min(9.4vw,18svh)]">{layered && others.length ? <><span className="hero-behind lg:absolute lg:top-22 lg:left-(--edge) lg:-z-2 lg:text-[min(calc((56vw-var(--edge))/5.1),24svh)]">{first}</span>{"\n"}{others.join("\n")}</> : s.heading}</h1>
        <div className="mt-6 flex flex-col gap-6 flat:mt-4 flat:flex-row flat:items-center flat:justify-between lg:mt-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-md leading-relaxed whitespace-pre-line text-white">{s.body}</p>
          <div className="grid gap-3 sm:flex">
            <SmartLink href={s.cta_href} label={s.cta_label} className="btn btn-primary min-h-14 px-8 text-base flat:min-h-11 flat:px-5 flat:whitespace-nowrap" />
            <SmartLink href={s.cta2_href} label={s.cta2_label} className="btn btn-enquire min-h-14 bg-midnight/40 px-8 text-base flat:min-h-11 flat:px-5 flat:whitespace-nowrap" />
          </div>
        </div>
      </div>
    </>
  );
}

/** Every part of the car that has published products, with the first three of them. */
async function machineParts(): Promise<MachinePart[]> {
  const all = await Promise.all(PARTS.map(async (part) => {
    const ranges = await Promise.all(part.categories.map((category) => getCatalogue({ category })));
    // One from each category in turn, so a part with several categories shows all of them.
    const mixed = Array.from({ length: 3 }, (_, i) => ranges.map((x) => x.products[i])).flat().filter((p) => !!p).slice(0, 3);
    return { ...part, href: `/category/${part.link ?? part.categories[0]}`, count: ranges.reduce((n, x) => n + x.total, 0), products: mixed.map((p) => ({ id: p.id, name: p.name, slug: p.slug, photo: thumbUrl(p.cover, 200), outOfStock: p.stock_status === "out_of_stock" })) };
  }));
  return all.filter((p) => p.count > 0);
}

/** The brand story uses close-up photos of real products. A chapter without a photo keeps its words. */
async function chapters(section: Section): Promise<Chapter[]> {
  return Promise.all(section.items.map(async (i) => {
    const photos = (i.product ? (await getProduct(i.product))?.product_media : [])?.filter((m) => m.role === "photo" && m.media?.kind === "image") ?? [];
    return { title: i.title, text: i.text ?? "", media: photos[(i.photo ?? 1) - 1]?.media ?? photos[0]?.media ?? null };
  }));
}

/** The spotlight products set in the admin panel, or the first featured product. */
async function spotlights(section: Section, fallback?: string): Promise<SpotlightProduct[]> {
  const items = section.items.filter((i) => i.product);
  const list = await Promise.all((items.length ? items : fallback ? [{ title: "", product: fallback, points: [] }] : []).map(async (i) => ({ item: i, p: await getProduct(i.product!) })));
  return list.flatMap(({ item, p }) => {
    const photos = p?.product_media.filter((m) => m.role === "photo" && m.media?.kind === "image").map((m) => m.media as Media) ?? [];
    return p && photos.length ? [{ tab: item.title || p.name, id: p.id, name: p.name, slug: p.slug, text: p.short_description, stock: p.stock_status, photos, points: (item.points ?? []).filter((x) => x.photo <= photos.length) }] : [];
  });
}

export default async function HomePage() {
  const [s, tree, featured, clips, reviews, newest, latest, settings] = await Promise.all([getSections("home"), getMenuCategories(), getFeatured(), getExhaustClips(), getLatestReviews(4), getCatalogue({ isNew: true }), getCatalogue({}), getSettings()]);
  const studio = !!s.machine && studioMode() === "on";
  const [vehicles, parts, builds, spots, story, cars, before, collections] = await Promise.all([s.finder || studio ? getVehicleOptions() : [], s.machine && !studio ? machineParts() : [], studio ? getStudioProducts() : [], s.spotlight ? spotlights(s.spotlight, featured[0]?.slug) : [], s.story ? chapters(s.story) : [], s.garage ? getBuilds() : [], s.transform?.media && s.transform.items[0]?.media_id ? getMedia(s.transform.items[0].media_id) : null, s.collections ? getCollections() : []]);
  const instagram = settings.instagram_username;
  const products = featured.length ? featured : latest.products.slice(0, 8);

  // Each product appears once: the spotlight, then new arrivals, then the featured grid.
  const shown = new Set(spots.map((p) => p.id));
  // Products marked as new first, then the newest ones, one from each category.
  const recent = new Set<string>();
  const arrivals = s.arrivals ? [...newest.products, ...latest.products.filter((p) => p.cover && p.stock_status !== "out_of_stock" && !recent.has(p.categoryName) && recent.add(p.categoryName))].filter((p, i, l) => !shown.has(p.id) && !featured.some((f) => f.id === p.id && !p.is_new_arrival) && l.findIndex((x) => x.id === p.id) === i).slice(0, 3) : [];
  const rest = products.filter((p) => !shown.has(p.id));
  const fresh = rest.filter((p) => !arrivals.some((a) => a.id === p.id));
  // Too few featured products: one from each other category fills the grid.
  const kinds = new Set<string>(), more = fresh.length < 5 ? (await getCatalogue({ sort: "popular" })).products.filter((p) => p.cover && p.stock_status !== "out_of_stock" && ![...fresh, ...arrivals].some((x) => x.id === p.id) && !shown.has(p.id) && !kinds.has(p.categoryName) && kinds.add(p.categoryName)) : [];
  const grid = [...fresh, ...more].slice(0, 5);
  const exhaust = tree.find((c) => c.slug === "exhaust-and-performance");
  const reviewVideo = s.reviews?.media && s.reviews.media.kind !== "image" ? s.reviews.media : null;
  const hero = s.hero, gift = s.hero_gift, [lead, ...others] = reviews, [first, ...otherCats] = tree;
  const cutout = hero?.media?.kind === "image" ? CUTOUT[hero.media.path ?? ""] : undefined;
  return (
    <>
      {hero && (
        <section aria-label="Highlights" className="relative isolate -mt-18 flex min-h-[calc(100svh-5rem)] flex-col justify-end overflow-hidden bg-midnight lg:-mt-20 lg:min-h-[calc(100svh-4.5rem)]">
          <HeroText section={hero} layered={!!cutout}>
            <div className="absolute inset-0 -z-10">
              {hero.media?.kind === "image" && <MediaImage media={hero.media} priority alt={hero.media.alt} sizes="(min-width: 1024px) 100vw, 180vw" className="h-[62%] w-full object-cover object-[72%_50%] sm:h-full sm:object-[70%_50%] lg:object-[70%_8%]" />}
              {hero.media?.kind === "video" && <video autoPlay muted loop playsInline poster={hero.media.poster_path ? fileUrl(hero.media.poster_path) : undefined} src={fileUrl(hero.media.path!)} aria-hidden="true" className="size-full object-cover motion-reduce:hidden" />}
              <div className="scrim-hero absolute inset-0" />
            </div>
            {cutout && <picture className="pointer-events-none absolute inset-0 -z-1 hidden lg:block"><source media="(min-width: 1024px)" srcSet={cutout} /><img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="" aria-hidden="true" className="size-full object-cover object-[70%_8%]" /></picture>}
          </HeroText>
        </section>
      )}

      {s.trust && s.trust.items.length > 0 && (
        <section aria-label="Why customers trust us" className="border-y border-carbon">
          <ul className="mx-auto grid max-w-[100rem] grid-cols-2 gap-x-6 gap-y-2 px-5 py-6 sm:flex sm:flex-wrap sm:justify-between sm:px-8">
            {s.trust.items.map((t) => <li key={t.title} className="font-heading text-lg leading-tight font-semibold tracking-wide text-white uppercase lg:text-xl">{t.title}</li>)}
          </ul>
        </section>
      )}

      {s.machine && studio && (
        <section aria-labelledby="studio" className="fit-y overflow-x-clip bg-[radial-gradient(60%_50%_at_38%_60%,#1b232b,transparent)] py-12">
          <div className="mx-auto max-w-[100rem] px-5 sm:px-8">
            <CarStudio vehicles={vehicles} products={builds} general={clips.find((c) => c.sound && !c.product && c.media.kind === "video") ?? null}>
              <h2 id="studio" className="h-display">{s.machine.heading}</h2>
              {s.machine.body && <p className="mt-3 max-w-2xl text-lg leading-relaxed">{s.machine.body}</p>}
            </CarStudio>
          </div>
        </section>
      )}

      {s.machine && parts.length > 0 && (
        <section aria-labelledby="machine" className="overflow-x-clip bg-[radial-gradient(60%_50%_at_38%_60%,#1b232b,transparent)] pt-12 pb-12 lg:pt-8 lg:pb-6">
          <div className="mx-auto max-w-[100rem] px-5 sm:px-8">
            <h2 id="machine" className="font-heading text-[clamp(3.25rem,9.6vw,10rem)] leading-[0.86] font-bold uppercase lg:max-w-[calc(100%-26rem)] lg:text-[clamp(3rem,min(6.2vw,12svh),8.5rem)]">{s.machine.heading}</h2>
            <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-4 lg:mt-1.5 lg:max-w-[calc(100%-26rem)]">{s.machine.body && <p className="max-w-md text-lg leading-relaxed">{s.machine.body}</p>}<Link href="/build-your-car" className="btn btn-primary relative z-10 min-h-13 px-7 text-base lg:min-h-11">Build Your Car</Link></div>
          </div>
          <div className="relative mx-auto max-w-[100rem]"><ExploreMachine parts={parts} /></div>
        </section>
      )}

      {s.story && <Story section={s.story} chapters={story} />}

      {s.collections && collections.length > 0 && (
        <section aria-labelledby="collections" className="fit-y py-14 lg:flex lg:h-(--free) lg:flex-col">
          <div className="mx-auto flex w-full max-w-[100rem] flex-1 flex-col px-5 sm:px-8 lg:min-h-0">
            <div className="mb-10 flex flex-col gap-4 lg:mb-6 lg:flex-row lg:items-end lg:justify-between"><div><h2 id="collections" className="h-display lg:!text-[clamp(3rem,min(5.6vw,10svh),6rem)]">{s.collections.heading}</h2>{s.collections.body && <p className="mt-4 max-w-xl text-lg leading-relaxed whitespace-pre-line lg:mt-2">{s.collections.body}</p>}</div><SmartLink href={s.collections.cta_href} label={s.collections.cta_label} className="inline-flex min-h-11 items-center self-start font-semibold text-white underline decoration-2 underline-offset-8 hover:text-electric lg:self-auto" /></div>
            <CollectionIndex list={collections} swipe />
          </div>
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

      {s.valvetronic && (
        <section aria-labelledby="valvetronic" className="paper">
          <div className={s.valvetronic.media ? "lg:grid lg:min-h-(--free) lg:grid-cols-[1.15fr_1fr]" : "wrap !px-0"}>
            {s.valvetronic.media && <div className="relative aspect-square overflow-hidden bg-graphite sm:aspect-3/2 lg:aspect-auto"><MediaImage media={s.valvetronic.media} alt={s.valvetronic.media.alt} sizes="(min-width: 1024px) 54vw, 100vw" className="absolute inset-0 size-full object-cover" /></div>}
            <div className="flex flex-col justify-center px-5 py-12 sm:px-8 lg:px-14 lg:py-8">
              <h2 id="valvetronic" className="h-display lg:!text-[clamp(3rem,min(5.6vw,10.5svh),6rem)]">{s.valvetronic.heading}</h2>
              {s.valvetronic.body && <p className="mt-6 max-w-md text-lg leading-relaxed whitespace-pre-line">{s.valvetronic.body}</p>}
              <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
                <SmartLink href={s.valvetronic.cta_href} label={s.valvetronic.cta_label} className="btn btn-primary min-h-14 px-8 text-base" />
                <ContactButton className="btn btn-enquire min-h-14 px-8 text-base">Enquire</ContactButton>
              </div>
              <div className="mt-8"><RoadUseNote /></div>
            </div>
          </div>
        </section>
      )}

      {s.finder && vehicles.length > 0 && (
        <section id="find-your-fit" aria-labelledby="finder" className="paper border-t border-carbon -scroll-mt-6 lg:-scroll-mt-4">
          <div className="mx-auto max-w-[100rem] px-5 py-12 sm:px-8 lg:py-24">
            <FindYourFit heading={s.finder.heading} vehicles={vehicles} label={s.finder.cta_label || "Show Parts"} categories={tree.map((c) => ({ name: c.name, slug: c.slug, children: c.children.map((x) => ({ name: x.name, slug: x.slug })) }))} />
            {s.finder.body && <p className="mt-6 max-w-xl leading-relaxed whitespace-pre-line">{s.finder.body}</p>}
          </div>
        </section>
      )}

      {s.collection && first && (
        <section aria-labelledby="collection" className="overflow-x-clip"><div className="wrap max-lg:py-14 fit-y">
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:h-[max(30rem,calc(100svh-5rem-2*clamp(1.75rem,5.5svh,7rem)))] lg:grid-cols-[1fr_1.15fr] lg:gap-x-10">
            <div className="contents lg:flex lg:min-h-0 lg:flex-col lg:gap-8">
              <div className="col-span-2">
                <h2 id="collection" className="h-display">{s.collection.heading}</h2>
                {s.collection.body && <p className="mt-6 max-w-sm leading-relaxed whitespace-pre-line lg:mt-4">{s.collection.body}</p>}
              </div>
              <ul className="order-2 col-span-2 grid grid-cols-2 gap-x-4 gap-y-10 lg:min-h-0 lg:flex-1 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-6">
                {otherCats.map((c) => (
                  <li key={c.id} className="group relative flex flex-col lg:min-h-0 lg:min-w-0">
                    <div className="aspect-4/5 overflow-hidden bg-graphite sm:aspect-3/2 lg:aspect-auto lg:min-h-0 lg:flex-1"><Photo media={c.media} alt="" sizes="(min-width: 1024px) 25vw, 50vw" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" /></div>
                    <h3 className="flex items-end justify-between gap-3 pt-4 font-heading text-2xl leading-[0.95] font-bold uppercase sm:text-3xl lg:min-h-[calc(1.9em+1rem)] lg:items-start lg:text-2xl xl:text-3xl"><Link href={`/category/${c.slug}`} className="after:absolute after:inset-0">{c.name}</Link><Arrow /></h3>
                  </li>
                ))}
              </ul>
            </div>
            <article className="group relative order-1 col-span-2 -mx-5 flex flex-col sm:-mx-8 lg:col-span-1 lg:mr-[min(-2rem,calc(38rem-50vw))] lg:ml-0 lg:min-h-0">
              <div className="aspect-square overflow-hidden bg-graphite sm:aspect-3/2 lg:aspect-auto lg:min-h-0 lg:flex-1"><Photo media={first.media} alt="" sizes="(min-width: 1024px) 56vw, 100vw" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" /></div>
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-midnight to-transparent p-5 pt-28 sm:p-8 sm:pt-32">
                <h3 className="flex items-end justify-between gap-3 font-heading text-5xl leading-[0.95] font-bold uppercase lg:text-6xl"><Link href={`/category/${first.slug}`} className="after:absolute after:inset-0">{first.name}</Link><Arrow /></h3>
                {first.children.length > 0 && <p className="mt-2 text-sm leading-relaxed text-white">{first.children.slice(0, 4).map((x) => x.name).join(", ")}</p>}
              </div>
            </article>
          </div></div>
        </section>
      )}

      {spots.length > 0 && <section aria-labelledby="spotlight" className="paper"><Spotlight products={spots} /></section>}

      {s.featured && (
        <section aria-labelledby="featured" className="paper">
          <div className={`wrap max-lg:pb-14 fit-y ${spots.length ? "max-lg:pt-6" : "max-lg:pt-14"}`}>
            <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between lg:mb-5">
              <div><h2 id="featured" className="h-section lg:!text-5xl">{s.featured.heading}</h2>{s.featured.body && <p className="mt-4 lg:mt-2 max-w-xl leading-relaxed whitespace-pre-line">{s.featured.body}</p>}</div>
              <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-8">{gift && <p className="flex items-center gap-2.5 text-white"><Gift className="size-5 shrink-0 text-racing" aria-hidden="true" />{`${gift.heading} ${gift.body}`.replace(/\s+/g, " ").trim()}</p>}
                {grid.length > 0 && <SmartLink href={s.featured.cta_href} label={s.featured.cta_label} className="inline-flex min-h-11 items-center self-start font-semibold text-white underline decoration-2 underline-offset-8 hover:text-electric sm:self-auto" />}</div>
            </div>
            {grid.length ? <ProductGrid products={grid} row={grid.length === 5} /> : <EmptyState title="Our catalogue is being prepared"><p>New products will appear here soon. Contact our team to ask about a specific accessory.</p><ContactButton /></EmptyState>}
          </div>
        </section>
      )}

      {s.sound && clips.length > 0 && (
        <section aria-labelledby="sound" className="py-14 lg:py-0">
          <ExhaustClips clips={clips} link={exhaust && <Link href={`/category/${exhaust.slug}`} className="btn btn-outline">See Exhaust Products</Link>}>
            <h2 id="sound" className="h-display">{s.sound.heading}</h2>
            {s.sound.body && <p className="mt-6 max-w-sm leading-relaxed whitespace-pre-line">{s.sound.body}</p>}
            <div className="mt-6 max-w-sm"><RoadUseNote /></div>
          </ExhaustClips>
        </section>
      )}

      {/* Real customer cars only. Stays off the page until the owner publishes the first one. */}
      {s.garage && cars.length > 0 && (
        <section aria-labelledby="garage" className="paper">
          <div className="wrap max-lg:py-14 fit-y lg:flex lg:h-(--free) lg:flex-col">
            <div className="mb-10 lg:mb-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"><div><h2 id="garage" className="h-display">{s.garage.heading}</h2>{s.garage.body && <p className="mt-5 lg:mt-3 max-w-lg text-lg leading-relaxed whitespace-pre-line">{s.garage.body}</p>}</div><div className="flex flex-wrap gap-3"><SmartLink href={s.garage.cta_href} label={s.garage.cta_label} className="btn btn-primary min-h-13 px-7" /><ShareCarButton className="btn btn-enquire min-h-13 px-7" /></div></div>
            <div className={`grid gap-10 lg:flex lg:min-h-0 lg:flex-1 lg:gap-8 ${cars.length === 2 ? "sm:grid-cols-2" : ""}`}>
              <BuildCard build={cars[0]} fill large={cars.length !== 2} heading="h3" />
              {cars.length > 1 && <div className={`grid gap-10 lg:flex lg:min-h-0 lg:flex-col lg:gap-6 ${cars.length > 2 ? "max-lg:sm:grid-cols-2 lg:w-1/3" : "lg:flex-1"}`}>{cars.slice(1, 3).map((b) => <BuildCard key={b.id} build={b} fill heading="h3" />)}</div>}
            </div>
          </div>
        </section>
      )}

      {/* Stays off the page until the owner adds two real photos of the same car. */}
      {s.transform?.media && before && (
        <section aria-labelledby="transform" className="pb-14 lg:pb-32">
          <div className="wrap mb-10"><h2 id="transform" className="h-display">{s.transform.heading}</h2>{s.transform.body && <p className="mt-6 max-w-sm leading-relaxed whitespace-pre-line">{s.transform.body}</p>}</div>
          <Compare before={before} after={s.transform.media} />
        </section>
      )}

      {s.arrivals && arrivals.length > 0 && (
        <section aria-labelledby="arrivals" className="paper">
          <div className="wrap max-lg:py-14 fit-y lg:grid lg:grid-cols-4 lg:gap-x-6">
            <div className="mb-7 flex flex-col items-start justify-between gap-3 lg:mb-0">
              <h2 id="arrivals" className="h-display lg:!text-[clamp(3rem,min(5.2vw,10svh),5rem)]">{s.arrivals.heading}</h2>
              <SmartLink href={s.arrivals.cta_href} label={s.arrivals.cta_label} className="inline-flex min-h-11 items-center font-semibold text-white underline decoration-2 underline-offset-8 hover:text-electric" />
            </div>
            <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:col-span-3 lg:items-start">
              {arrivals.map((p) => <li key={p.id} className="w-[62vw] max-w-72 shrink-0 snap-center sm:max-w-none sm:w-auto"><ProductCard product={p} /></li>)}
            </ul>
          </div>
        </section>
      )}

      {s.reviews && (lead || s.reviews.items.length > 0 || reviewVideo) && (
        <section aria-labelledby="reviews" className="wrap max-lg:py-14 fit-y">
          <div className={`grid gap-8 lg:items-center lg:gap-16 ${reviewVideo ? "lg:grid-cols-[1fr_1.4fr]" : ""}`}>
            <div>
              <h2 id="reviews" className="h-display">{s.reviews.heading}</h2>{s.reviews.body && <p className="mt-6 max-w-sm leading-relaxed whitespace-pre-line">{s.reviews.body}</p>}
              {s.reviews.items.length > 0 && (
                <div className="mt-8">
                  {s.reviews.items.map((x) => <p key={x.title} className="flex flex-wrap items-end gap-x-5 gap-y-3"><span className="font-heading text-[clamp(6rem,15vw,13rem)] leading-[0.76] font-bold text-white lg:text-[clamp(5rem,min(11vw,20svh),11rem)]">{x.title}</span><span className="max-w-44 text-lg leading-snug sm:max-w-52">{x.text}</span></p>)}
                  <SmartLink href={s.reviews.cta_href} label={s.reviews.cta_label} className="btn btn-enquire mt-7 min-h-14 w-full px-8 text-base sm:w-auto" />
                </div>
              )}
            </div>
            {/* As wide as fits next to the text without being taller than the screen. */}
            {reviewVideo && <div className="w-full min-w-0 lg:mx-auto lg:max-w-[calc((var(--free)-2*clamp(1.75rem,5.5svh,7rem))*var(--shape))]" style={{ "--shape": reviewVideo.width && reviewVideo.height ? reviewVideo.width / reviewVideo.height : 1.78 } as React.CSSProperties}><SilentVideo media={reviewVideo} title={reviewVideo.title || "Customer reviews"} /></div>}
          </div>
          {lead && <div className="mt-14"><ReviewItem review={lead} lead /><div className="mt-10">{others.map((r) => <ReviewItem key={r.id} review={r} />)}</div></div>}
        </section>
      )}

      <ContactBand section={s.contact} />
      <LocationMap settings={settings} />
      <EnquiryBar />
    </>
  );
}
