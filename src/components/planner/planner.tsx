"use client";
import { ArrowRight, Check, Images, Plus, Sparkles, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandOptions } from "@/components/site/brand-options";
import { CarSearch } from "@/components/site/car-search";
import { ContactButton } from "@/components/site/contact";
import { Modal } from "@/components/ui/modal";
import { anglesFor, COLOURS } from "@/lib/car-studio";
import type { PlannerPart, VehicleOption } from "@/lib/data";
import { carName, FIT_LABEL, fitOf, YEARS, type Car } from "@/lib/fit";
import { formatPrice } from "@/lib/format";
import { saveMyCar, useMyCar } from "@/lib/my-car";
import { MAX_PARTS, planCost, planQuery, priceText, readPlan, replaces } from "@/lib/planner";
import { emit } from "@/lib/track";
import { AiStage, type Wish } from "./ai-stage";
import { GROUPS } from "./groups";
import { PlannerStage } from "./stage";
import { PlannerSummary, type Chosen } from "./summary";

type Saved = { query: string; name: string; parts: number };
const KEY = "eac-builds";
const readSaved = (): Saved[] => { try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x): x is Saved => typeof x?.query === "string" && typeof x?.name === "string").slice(0, 6) : []; } catch { return []; } };
const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth") as ScrollBehavior;

/** Choose a car, choose real parts that are listed for it, see an honest estimate, then save, share or send it. */
export function Planner({ vehicles, parts, siteUrl, gift, ai }: { vehicles: VehicleOption[]; parts: PlannerPart[]; siteUrl: string; gift: string; /** Show the visitor's own car as an AI picture. */ ai?: boolean }) {
  const search = useSearchParams(), mine = useMyCar();
  const [first] = useState(() => readPlan(search.toString(), vehicles, parts.map((p) => p.id)));
  const [car, setCar] = useState<Car | null>(first.car), [colour, setColour] = useState(first.colour), [picks, setPicks] = useState<string[]>(first.parts);
  /** The homepage can send a brand without a model. */
  const asked = vehicles.find((v) => v.slug === search.get("brand"))?.slug;
  const [draft, setDraft] = useState({ brand: first.car?.brand ?? asked ?? mine?.brand ?? "", model: first.car?.model ?? (asked ? "" : mine?.model) ?? "", year: String(first.car?.year ?? mine?.year ?? ""), variant: first.car?.variant ?? mine?.variant ?? "" });
  const [open, setOpen] = useState<string | null>(null), [photos, setPhotos] = useState<PlannerPart | null>(null), [saved, setSaved] = useState<Saved[]>(readSaved), [said, setSaid] = useState(""), [picture, setPicture] = useState<string | null>(null), [wish, setWish] = useState<Wish | null>(null);
  const panel = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null);

  const usable: Chosen[] = car ? parts.flatMap((p) => { const { fit } = fitOf(p, car); return fit === "no" ? [] : [{ ...p, fit }]; }) : [];
  const known = GROUPS.flatMap((g) => g.categories);
  const groups = [...GROUPS, { key: "more", name: "More parts", text: "Other parts and accessories for your car.", categories: [...new Set(usable.map((p) => p.category))].filter((c) => !known.includes(c)) }].map((g) => ({ ...g, parts: usable.filter((p) => g.categories.includes(p.category)).sort((a, b) => Number(a.fit === "universal") - Number(b.fit === "universal") || Number(a.out) - Number(b.out)) })).filter((g) => g.parts.length);
  const group = groups.find((g) => g.key === open), items = picks.flatMap((id) => usable.find((p) => p.id === id) ?? []), cost = planCost(items);
  const listed = (group?.parts ?? groups.flatMap((g) => g.parts)), sections = car ? [{ title: `Made for your ${car.modelName}`, parts: listed.filter((p) => p.fit !== "universal") }, { title: "Universal fit items", parts: listed.filter((p) => p.fit === "universal") }].filter((s, i) => i === 0 || s.parts.length) : [];
  const query = car ? planQuery({ car, colour, parts: items.map((i) => i.id) }) : "";
  // The address always holds the build, so reloading or copying the address keeps it.
  useEffect(() => { if (query) history.replaceState(history.state, "", `${location.pathname}?${query}`); }, [query]);

  /** On phones the car is above the form and the parts. */
  const toCar = () => { if (innerWidth < 1024) requestAnimationFrame(() => { const top = document.getElementById("my-car")?.getBoundingClientRect().top; if (top !== undefined) scrollBy({ top: top - 90, behavior: smooth() }); }); };
  const make = vehicles.find((v) => v.slug === draft.brand);
  const start = () => {
    const m = make?.models.find((x) => x.slug === draft.model);
    if (!make || !m) return;
    const next: Car = { brand: make.slug, brandName: make.name, model: m.slug, modelName: m.name, year: Number(draft.year) || null, variant: draft.variant.trim() };
    const lost = picks.filter((id) => { const p = parts.find((x) => x.id === id); return !p || fitOf(p, next).fit === "no"; });
    setCar(next); saveMyCar(next); setOpen(null); setPicks(picks.filter((id) => !lost.includes(id)));
    setSaid(lost.length ? `${lost.length} ${lost.length === 1 ? "part was" : "parts were"} removed, because ${lost.length === 1 ? "it is" : "they are"} not listed for this car.` : "");
    emit("planner_car", { brand: next.brand, model: next.model });
    if (ai) toCar();
  };
  const show = (key: string | null) => {
    setOpen(key);
    // On phones the parts open below the car.
    requestAnimationFrame(() => { if (key) title.current?.focus({ preventScroll: true }); if (innerWidth < 1024 && panel.current) { const top = panel.current.getBoundingClientRect().top; if (top > innerHeight * 0.6 || top < 70) scrollBy({ top: top - 90, behavior: smooth() }); } });
  };
  const toggle = (p: Chosen) => {
    if (picks.includes(p.id)) { setPicks(picks.filter((x) => x !== p.id)); setSaid(`${p.name} removed.`); return; }
    const old = items.find((i) => replaces(i.category, p.category));
    if (!old && items.length >= MAX_PARTS) { setSaid(`A build can have up to ${MAX_PARTS} parts.`); return; }
    setPicks([...picks.filter((x) => x !== old?.id), p.id]); setSaid(old ? `${p.name} replaces ${old.name}.` : `${p.name} added.`);
    emit("planner_add", { product: p.slug });
    // One tap is enough: the picture turns to the right side of the car and the part is fitted.
    if (ai && anglesFor(p.category, p.name).length) { setWish({ id: p.id, at: (wish?.at ?? 0) + 1 }); toCar(); }
  };
  const store = (list: Saved[]) => { setSaved(list); try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode */ } };
  const save = () => { if (car) { store([{ query, name: carName(car), parts: items.length }, ...saved.filter((s) => s.query !== query)].slice(0, 6)); emit("planner_save", {}); } };
  const load = (s: Saved) => { const p = readPlan(s.query, vehicles, parts.map((x) => x.id)); if (!p.car) return; setCar(p.car); saveMyCar(p.car); setColour(p.colour); setPicks(p.parts); setOpen(null); setSaid(""); setDraft({ brand: p.car.brand, model: p.car.model, year: String(p.car.year ?? ""), variant: p.car.variant }); };
  const toBuild = () => document.getElementById("my-build")?.scrollIntoView({ behavior: smooth() });

  const marks = { keys: groups.map((g) => g.key), active: open, chosen: groups.filter((g) => g.parts.some((p) => picks.includes(p.id))).map((g) => g.key), onPick: show };
  const swatches = (
    <fieldset><legend className="label">Colour: {COLOURS.find((c) => c.key === colour)!.name}</legend><div className="flex flex-wrap gap-x-0.5 gap-y-1 sm:gap-1.5">{COLOURS.map((c) => (
      <label key={c.key} className="relative grid size-10 cursor-pointer place-items-center rounded-full sm:size-11 has-checked:outline-2 has-checked:outline-electric has-focus-visible:outline-3 has-focus-visible:outline-white"><input type="radio" name="planner-colour" value={c.key} checked={colour === c.key} onChange={() => setColour(c.key)} className="absolute inset-0 cursor-pointer opacity-0" aria-label={c.name} /><span aria-hidden="true" className="size-8 rounded-full border border-edge" style={{ background: c.hex }} /></label>))}</div></fieldset>
  );
  return (
    <>
      <div className="mx-auto grid max-w-[100rem] gap-x-10 gap-y-6 px-5 pb-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_25rem] xl:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="min-w-0 lg:sticky lg:top-20 lg:self-start">{ai && car ? <AiStage car={car} colour={colour} items={items} wish={wish} onPicture={setPicture} {...marks} /> : <PlannerStage colour={colour} {...marks} />}</div>

        <div ref={panel} className="min-w-0 lg:min-h-[calc(var(--free)-9rem)]">
          {!car ? (
            <form onSubmit={(e) => { e.preventDefault(); start(); }} className="space-y-5">
              <h2 className="font-heading text-3xl font-bold uppercase">1. Your car</h2>
              <CarSearch small vehicles={vehicles.filter((v) => v.models.length)} onPick={(c) => setDraft({ ...draft, brand: c.brand, model: c.model })} />
              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0"><label htmlFor="plan-brand" className="label">Brand</label><select id="plan-brand" value={draft.brand} onChange={(e) => setDraft({ ...draft, brand: e.target.value, model: "" })} className="field"><option value="">Choose brand</option><BrandOptions vehicles={vehicles.filter((v) => v.models.length)} /></select></div>
                <div className="min-w-0"><label htmlFor="plan-model" className="label">Model</label><select id="plan-model" value={draft.model} disabled={!make} onChange={(e) => setDraft({ ...draft, model: e.target.value })} className="field"><option value="">Choose model</option>{make?.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select></div>
                <div className="min-w-0"><label htmlFor="plan-year" className="label">Year</label><select id="plan-year" value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} className="field"><option value="">Not sure</option>{YEARS().map((y) => <option key={y}>{y}</option>)}</select></div>
                <div className="min-w-0"><label htmlFor="plan-variant" className="label">Variant (optional)</label><input id="plan-variant" maxLength={40} autoComplete="off" value={draft.variant} onChange={(e) => setDraft({ ...draft, variant: e.target.value })} className="field" /></div>
              </div>
              {swatches}
              <button disabled={!draft.model} className="btn btn-primary min-h-14 w-full text-lg">{ai ? "Show My Car" : "Choose Parts"}<ArrowRight className="size-5" aria-hidden="true" /></button>
              <p className="text-sm">Car not in the list? <ContactButton className="font-semibold text-electric underline underline-offset-4">Ask our team</ContactButton>, or see <Link href="/products?fit=universal" className="font-semibold text-electric underline underline-offset-4">universal fit items</Link>.</p>
              {saved.length > 0 && <div className="border-t border-carbon pt-5"><h3 className="font-heading text-xl font-bold">Your saved builds</h3><ul className="mt-2 divide-y divide-carbon">{saved.map((s) => <li key={s.query} className="flex items-center gap-2"><button type="button" onClick={() => load(s)} className="flex min-h-12 flex-1 items-center justify-between gap-3 text-left text-white hover:text-electric"><span>{s.name}</span><span className="text-sm text-silver">{s.parts} {s.parts === 1 ? "part" : "parts"}</span></button><button type="button" aria-label={`Delete the saved ${s.name} build`} onClick={() => store(saved.filter((x) => x.query !== s.query))} className="btn btn-quiet size-11 !p-0"><Trash2 className="size-4" /></button></li>)}</ul></div>}
            </form>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-carbon pb-3"><p className="min-w-0 font-semibold text-white">{carName(car)}</p><button type="button" onClick={() => { setDraft({ brand: car.brand, model: car.model, year: String(car.year ?? ""), variant: car.variant }); setCar(null); setPicture(null); setOpen(null); setSaid(""); }} className="min-h-11 shrink-0 font-semibold text-electric underline underline-offset-4">Change car</button></div>
              <h2 ref={title} tabIndex={-1} className="pt-5 font-heading text-3xl leading-tight font-bold uppercase outline-none">2. Parts for your car</h2>
              <p className="mt-2 leading-relaxed">{group ? group.text : ai ? `Tap a product to see it on your ${car.modelName}.` : "Add the parts you like to your build."}</p>
              <div className="mt-5 space-y-5">
                <div><label htmlFor="plan-type" className="label">Type of part</label><select id="plan-type" value={group?.key ?? ""} onChange={(e) => setOpen(e.target.value || null)} className="field"><option value="">All parts ({usable.length})</option>{groups.map((g) => <option key={g.key} value={g.key}>{g.name} ({g.parts.length})</option>)}</select></div>
                {swatches}
              </div>
              {sections.map((s) => (
                <section key={s.title} aria-label={s.title} className="mt-8"><h3 className="flex items-baseline justify-between gap-3 border-b border-carbon pb-2 font-heading text-2xl font-semibold text-white">{s.title}<span className="font-sans text-sm font-normal text-silver">{s.parts.length}</span></h3>
                  {s.parts.length === 0 ? <p className="mt-3 text-sm leading-relaxed">We have no {group ? group.name.toLowerCase() : "parts"} listed only for this car yet. The universal items below can be used on many cars.</p> : (
                    <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6">{s.parts.map((p) => { const on = picks.includes(p.id), see = ai && anglesFor(p.category, p.name).length > 0; return (
                      <li key={p.id} className="flex min-w-0 flex-col">
                        <button type="button" onClick={() => setPhotos(p)} aria-label={`See photos of ${p.name}`} className={`group relative aspect-square w-full overflow-hidden bg-graphite ${on ? "outline-3 outline-electric" : ""}`}>{p.photo && <img src={p.photo} alt="" width={300} height={300} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />}{on && <span className="absolute top-0 left-0 flex items-center gap-1 bg-electric px-2 py-1 text-sm font-semibold text-midnight"><Check className="size-4" aria-hidden="true" />{see ? "On your car" : "Added"}</span>}<span className="absolute right-0 bottom-0 grid size-8 place-items-center bg-midnight text-white"><Images className="size-4" aria-hidden="true" /></span></button>
                        <h4 className="mt-2 font-heading text-lg leading-tight font-semibold"><Link href={`/products/${p.slug}`} target="_blank" className="hover:text-electric">{p.name}</Link></h4>
                        <p className="mt-1 text-sm text-white">{priceText(p)}{p.fitting !== null && <span className="text-silver">, fitting about {formatPrice(p.fitting)}</span>}</p>
                        {p.fit === "year" && <p className="mt-1 text-xs">{FIT_LABEL.year}</p>}{p.unverified && <p className="mt-1 text-xs">Road-use approval not verified</p>}{p.out && <p className="mt-1 text-xs text-white">Out of stock</p>}
                        <div className="mt-auto pt-3">{on
                          ? <button type="button" onClick={() => toggle(p)} aria-label={`Remove ${p.name}`} className="btn w-full bg-white !px-2 text-midnight"><X className="size-4" aria-hidden="true" />Remove</button>
                          : <button type="button" onClick={() => toggle(p)} aria-label={see ? `See on My Car: ${p.name}` : `Add ${p.name}`} className="btn btn-outline w-full !px-2 whitespace-nowrap">{see ? <Sparkles className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}{see ? "See on My Car" : "Add to Build"}</button>}</div>
                      </li>); })}</ul>)}
                </section>))}
              <p className="mt-8 text-sm leading-relaxed">Looking for alloy wheels or another part? Add it in the note when you ask for your quotation, or <ContactButton className="font-semibold text-electric underline underline-offset-4">ask our team</ContactButton>.</p>
              <p className="mt-3 text-sm"><Link href={`/products?${new URLSearchParams({ brand: car.brand, model: car.model, ...(car.year && { year: String(car.year) }) })}`} className="inline-flex min-h-11 items-center font-semibold text-electric underline underline-offset-4">See all parts for this car as a list</Link></p>
              {items.length > 0 && <button type="button" onClick={toBuild} className="btn btn-primary mt-6 hidden min-h-14 w-full justify-between text-lg lg:flex lg:sticky lg:bottom-24"><span>{items.length} {items.length === 1 ? "part" : "parts"}{cost.total > 0 && `, from ${formatPrice(cost.total)}`}</span><span className="flex items-center gap-2">See My Build<ArrowRight className="size-5" aria-hidden="true" /></span></button>}
            </>
          )}
          <p role="status" className="mt-4 text-sm text-white empty:hidden">{said}</p>
        </div>
      </div>
      {car && items.length > 0 && <>
        <PlannerSummary plan={{ car, colour, parts: items.map((i) => i.id) }} items={items} siteUrl={siteUrl} gift={gift} picture={picture} saved={saved.some((s) => s.query === query)} onSave={save} onRemove={(id) => setPicks(picks.filter((x) => x !== id))} />
        <div className="sticky bottom-0 z-20 border-t border-carbon bg-midnight p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"><button type="button" onClick={toBuild} className="btn btn-primary min-h-12 w-full justify-between text-base"><span>{items.length} {items.length === 1 ? "part" : "parts"}{cost.total > 0 && `, from ${formatPrice(cost.total)}`}</span><span>See My Build</span></button></div>
      </>}
      <Modal open={!!photos} onClose={() => setPhotos(null)} title={photos?.name ?? ""} className="max-w-3xl">{photos && <PartPhotos part={photos} close={() => setPhotos(null)} />}</Modal>
    </>
  );
}

function PartPhotos({ part: p, close }: { part: PlannerPart; close: () => void }) {
  const [at, setAt] = useState(0), [zoom, setZoom] = useState(false);
  return (
    <>
      <div className={`max-h-[60dvh] bg-midnight ${zoom ? "overflow-auto" : "overflow-hidden"}`}>{p.photos[at] ? <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? "Make the photo smaller" : "Make the photo larger"} className={`block ${zoom ? "w-[200%] cursor-zoom-out" : "w-full cursor-zoom-in"}`}><img src={p.photos[at]} alt={`${p.name}, photo ${at + 1}`} className={zoom ? "w-full" : "mx-auto max-h-[60dvh] w-auto"} /></button> : <p className="p-10 text-center">Photo coming soon.</p>}</div>
      {p.photos.length > 1 && <ul className="mt-3 flex gap-2 overflow-x-auto p-1" aria-label="Photos">{p.photos.map((src, i) => <li key={src} className="shrink-0"><button type="button" aria-current={i === at} aria-label={`Show photo ${i + 1}`} onClick={() => { setAt(i); setZoom(false); }} className={`block size-16 border-2 ${i === at ? "border-electric" : "border-transparent"}`}><img src={src} alt="" className="size-full object-cover" /></button></li>)}</ul>}
      <div className="mt-4 flex flex-wrap justify-between gap-3"><Link href={`/products/${p.slug}`} target="_blank" className="btn btn-outline">All Details</Link><button type="button" onClick={close} className="btn btn-quiet"><X className="size-4" aria-hidden="true" />Close</button></div>
    </>
  );
}
