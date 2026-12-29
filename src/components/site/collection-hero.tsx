import { Photo } from "@/components/site/product-card";
import type { Collection } from "@/lib/data";
import type { ProductCard } from "@/lib/types";
import type { Look } from "./collection-products";

const Story = ({ c, className = "" }: { c: Collection; className?: string }) => <div className={`space-y-4 text-lg leading-relaxed ${className}`}>{c.story.split(/\n\s*\n/).filter(Boolean).map((p) => <p key={p}>{p}</p>)}</div>;
/** The first screen of a collection. Each look has its own composition, so no two collections open the same way. */
export function CollectionHero({ collection: c, look, products }: { collection: Collection; look: Look; products: ProductCard[] }) {
  const photo = (sizes: string, className: string) => <Photo media={c.media ?? products[0]?.cover ?? null} alt={c.media?.alt || c.name} sizes={sizes} priority className={className} />;
  const wrap = "mx-auto max-w-[100rem] px-5 sm:px-8";
  if (look === "carbon") return (
    <header className="weave overflow-x-clip"><div className={`${wrap} grid gap-10 py-10 lg:min-h-(--free) lg:grid-cols-12 lg:items-end lg:gap-8 lg:py-14`}>
      <div className="relative z-10 lg:col-span-7 lg:pb-6"><p className="font-heading text-2xl text-white lg:text-3xl">{c.tagline}</p><h1 className="mt-3 font-heading text-[clamp(3.4rem,15vw,9.5rem)] leading-[0.84] font-bold uppercase lg:-mr-40 lg:text-[min(10vw,19svh)]">{c.name}</h1><Story c={c} className="mt-8 max-w-lg" /></div>
      <div className="-order-1 -mx-5 aspect-4/5 overflow-hidden sm:mx-0 lg:order-none lg:col-span-5 lg:aspect-auto lg:h-[calc(var(--free)-7rem)]">{photo("(min-width: 1024px) 42vw, 100vw", "size-full object-cover")}</div></div></header>
  );
  if (look === "performance") return (
    <header className="overflow-x-clip"><div className="grid lg:min-h-(--free) lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col justify-end bg-racing px-5 py-10 sm:px-8 lg:py-14 lg:pr-14 lg:pl-[max(2rem,calc(50vw-48rem))]"><h1 className="font-heading text-[clamp(3.4rem,14vw,8.5rem)] leading-[0.84] font-bold uppercase lg:text-[min(8vw,17svh)]">{c.name}</h1><p className="mt-5 font-heading text-3xl font-semibold text-white">{c.tagline}</p></div>
      <div className="aspect-square overflow-hidden lg:aspect-auto lg:h-(--free)">{photo("(min-width: 1024px) 50vw, 100vw", "size-full object-cover")}</div></div>
      <div className={`${wrap} pt-12 lg:grid lg:grid-cols-[1.1fr_1fr] lg:pt-16`}><Story c={c} className="max-w-xl lg:col-start-2" /></div></header>
  );
  if (look === "black") return (
    <header className="bg-[#000]"><div className={`${wrap} grid gap-8 py-8 lg:min-h-(--free) lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-12 lg:py-10`}>
      <h1 className="font-heading text-[clamp(4rem,19vw,10rem)] leading-[0.82] font-bold uppercase lg:text-[min(9vw,20svh)]">{c.name}</h1>
      <div className="aspect-3/4 overflow-hidden lg:h-[calc(var(--free)-5rem)] lg:max-w-[34vw]">{photo("(min-width: 1024px) 34vw, 100vw", "size-full object-cover grayscale")}</div>
      <div className="lg:self-end lg:pb-4"><p className="font-heading text-3xl leading-none font-semibold text-white">{c.tagline}</p><Story c={c} className="mt-6 max-w-sm" /></div></div></header>
  );
  if (look === "interior") return (
    <header><div className={`${wrap} py-10 lg:py-14`}><div className="grid gap-8 lg:grid-cols-12 lg:items-end"><h1 className="h-display lg:col-span-7">{c.name}</h1><p className="font-heading text-3xl leading-tight font-semibold text-white lg:col-span-4 lg:col-start-9">{c.tagline}</p></div>
      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end"><div className="-mx-5 aspect-4/5 overflow-hidden sm:mx-0 sm:aspect-4/3 lg:col-span-8 lg:aspect-16/9">{photo("(min-width: 1024px) 66vw, 100vw", "size-full object-cover object-[50%_60%]")}</div><Story c={c} className="lg:col-span-4" /></div></div></header>
  );
  if (look === "european") return (
    <header><div className="aspect-4/3 overflow-hidden sm:aspect-2/1 lg:aspect-auto lg:h-[calc(var(--free)*0.62)]">{photo("100vw", "size-full object-cover object-[50%_70%]")}</div>
      <div className={`${wrap} grid gap-8 border-b border-carbon py-10 lg:grid-cols-[1.5fr_1fr] lg:gap-20 lg:py-14`}><div><h1 className="h-display">{c.name}</h1><p className="mt-5 text-2xl text-white">{c.tagline}</p></div><Story c={c} className="border-t border-carbon pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10" /></div></header>
  );
  return (
    <header className="overflow-x-clip"><div className="relative isolate flex min-h-[70svh] flex-col justify-end lg:min-h-(--free)"><div className="absolute inset-0 -z-10">{photo("100vw", "size-full object-cover")}<div className="absolute inset-0 bg-linear-to-t from-midnight via-midnight/50 to-transparent" /></div>
      <div className={`${wrap} w-full pt-60 pb-10 lg:pb-14`}><h1 className="max-w-6xl font-heading text-[clamp(3.6rem,17vw,10rem)] leading-[0.82] font-bold uppercase lg:text-[min(11vw,24svh)]">{c.name}</h1><p className="mt-4 font-heading text-3xl font-semibold text-white">{c.tagline}</p></div></div>
      <div className={wrap}><Story c={c} className="max-w-2xl py-10 lg:ml-auto" /></div></header>
  );
}
