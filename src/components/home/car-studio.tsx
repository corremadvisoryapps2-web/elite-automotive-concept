"use client";
import { Check, ChevronLeft, ChevronRight, Download, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BrandOptions } from "@/components/site/brand-options";
import { CarSearch } from "@/components/site/car-search";
import { ContactButton } from "@/components/site/contact";
import { ANGLES, anglesFor, COLOURS, fitsCar, PARTS, partOf, TURN, type Angle } from "@/lib/car-studio";
import type { Clip, StudioProduct, VehicleOption } from "@/lib/data";
import { fileUrl } from "@/lib/media";
import { emit } from "@/lib/track";

type Car = { brand: string; brandName: string; model: string; modelName: string; colour: string };

/** Choose a car and a colour, see an AI picture of it, then fit a product and turn the car. */
export function CarStudio({ vehicles, products, general, children }: { vehicles: VehicleOption[]; products: StudioProduct[]; /** A recording that stands for valvetronic exhausts in general. */ general: Clip | null; children: ReactNode }) {
  const [brand, setBrand] = useState(""), [model, setModel] = useState(""), [colour, setColour] = useState<string>("white");
  const [car, setCar] = useState<Car | null>(null);
  const [angle, setAngle] = useState<Angle>("front");
  /** Finished pictures: "front" for the plain car, "front:product" with a product. */
  const [pictures, setPictures] = useState<Record<string, string>>({});
  const [partKey, setPartKey] = useState(""), [chosen, setChosen] = useState(""), [fitted, setFitted] = useState("");
  const [busy, setBusy] = useState(""), [error, setError] = useState(""), [before, setBefore] = useState(false), [playing, setPlaying] = useState(false);
  const run = useRef<AbortController | null>(null), drag = useRef<number | null>(null), sound = useRef<HTMLAudioElement>(null), stage = useRef<HTMLDivElement>(null);
  useEffect(() => () => run.current?.abort(), []);

  const make = vehicles.find((v) => v.slug === brand);
  const usable = car ? products.filter((p) => fitsCar(p.cars, car.brandName, car.modelName)) : [];
  const parts = PARTS.filter((x) => usable.some((p) => x.categories.includes(p.category))), part = parts.find((p) => p.key === partKey) ?? parts[0];
  const product = products.find((p) => p.id === fitted) ?? null, views = product ? anglesFor(product.category, product.name) : [];
  const turn = angle === "inside" ? (["inside"] as Angle[]) : TURN;
  const withPart = !!product && views.includes(angle), plainUrl = pictures[angle], fittedUrl = withPart ? pictures[`${angle}:${fitted}`] : undefined;
  const url = withPart && !before ? fittedUrl : plainUrl;
  const sample = product && partOf(product.category)?.key === "exhaust" ? (product.sound ? { path: product.sound.path, own: true } : product.category === "valvetronic-exhaust-systems" && general ? { path: general.media.path, own: false } : null) : null;
  const clip = sample?.path ? { src: fileUrl(sample.path), own: sample.own } : null;

  const quiet = () => { sound.current?.pause(); setPlaying(false); };
  /** Fetches the pictures that are still missing for this view, one after the other. */
  const load = async (c: Car, a: Angle, p: string, have: Record<string, string>) => {
    run.current?.abort();
    const stop = (run.current = new AbortController()), seen = products.find((x) => x.id === p);
    const wanted = [a, ...(seen && anglesFor(seen.category, seen.name).includes(a) ? [`${a}:${p}`] : [])].filter((k) => !have[k]);
    setError(""); setBefore(false);
    try {
      for (const key of wanted) {
        setBusy(key.includes(":") ? `Fitting it on your ${c.modelName}` : a === "inside" ? `Opening your ${c.modelName}` : have.front ? `Turning your ${c.modelName}` : `Making your ${c.modelName}`);
        const res = await fetch("/api/car-studio", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brand: c.brand, model: c.model, colour: c.colour, angle: a, product: key.includes(":") ? p : undefined }) });
        const body = await res.json().catch(() => null);
        if (!res.ok || !body?.url) throw new Error(body?.message ?? "Something went wrong. Please try again.");
        if (stop.signal.aborted) return;
        setPictures((all) => ({ ...all, [key]: body.url }));
      }
    } catch (e) { if (!stop.signal.aborted) setError(e instanceof TypeError ? "No connection. Please check your internet and try again." : (e as Error).message); }
    if (!stop.signal.aborted) setBusy("");
  };
  const toStage = () => { if (innerWidth < 1024) stage.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); };
  const build = () => {
    const m = make?.models.find((x) => x.slug === model);
    if (!make || !m) return;
    const c = { brand, brandName: make.name, model, modelName: m.name, colour };
    quiet(); setCar(c); setPictures({}); setAngle("front"); setFitted(""); setChosen(""); setPartKey(""); toStage();
    emit("car_studio", { brand, model, colour });
    void load(c, "front", "", {});
  };
  const fit = () => {
    const p = products.find((x) => x.id === chosen);
    if (!car || !p) return;
    const a = anglesFor(p.category, p.name)[0];
    quiet(); setFitted(p.id); setAngle(a); toStage();
    emit("car_studio_fit", { product: p.slug, brand: car.brand, model: car.model });
    void load(car, a, p.id, pictures);
  };
  const look = (a: Angle) => { if (!car || a === angle) return; setAngle(a); void load(car, a, fitted, pictures); };
  const step = (by: number) => look(TURN[(TURN.indexOf(angle) + by + TURN.length) % TURN.length]);
  const listen = () => { const s = sound.current!; if (playing) quiet(); else s.play().then(() => setPlaying(true), () => setError("The sound could not be played on this device.")); };

  const paint = COLOURS.find((c) => c.key === car?.colour)?.name.toLowerCase();
  return (
    <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_23rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="lg:col-start-1 lg:row-start-1">{children}</div>

      <div className="order-2 min-w-0 lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {!car ? (
          <form onSubmit={(e) => { e.preventDefault(); build(); }} className="space-y-4">
            <p className="font-heading text-2xl font-bold text-white">1. Which car do you have?</p>
            <CarSearch small vehicles={vehicles} onPick={(c) => { setBrand(c.brand); setModel(c.model); }} />
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0"><label htmlFor="studio-brand" className="label">Brand</label><select id="studio-brand" value={brand} onChange={(e) => { setBrand(e.target.value); setModel(""); }} className="field"><option value="">Choose brand</option><BrandOptions vehicles={vehicles.filter((v) => v.models.length)} /></select></div>
              <div className="min-w-0"><label htmlFor="studio-model" className="label">Model</label><select id="studio-model" value={model} disabled={!make} onChange={(e) => setModel(e.target.value)} className="field"><option value="">Choose model</option>{make?.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select></div>
            </div>
            <fieldset><legend className="label">Colour: {COLOURS.find((c) => c.key === colour)!.name}</legend>
              <div className="flex flex-wrap gap-2">{COLOURS.map((c) => (
                <label key={c.key} className="relative grid size-11 cursor-pointer place-items-center rounded-full has-checked:outline-2 has-checked:outline-electric has-focus-visible:outline-3 has-focus-visible:outline-white">
                  <input type="radio" name="studio-colour" value={c.key} checked={colour === c.key} onChange={() => setColour(c.key)} className="absolute inset-0 cursor-pointer opacity-0" aria-label={c.name} />
                  <span aria-hidden="true" className="size-8 rounded-full border border-edge" style={{ background: c.hex }} />
                </label>))}</div>
            </fieldset>
            <button disabled={!model} className="btn btn-primary min-h-13 w-full text-base">Show My Car</button>
          </form>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); fit(); }} className="flex flex-col lg:h-[max(23rem,calc(var(--free)-9.5rem))]">
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-carbon pb-3"><p className="min-w-0 text-white"><strong className="font-semibold">{car.brandName} {car.modelName}</strong>, {paint}</p><button type="button" onClick={() => { run.current?.abort(); quiet(); setBusy(""); setError(""); setCar(null); setPictures({}); setFitted(""); setAngle("front"); }} className="min-h-11 shrink-0 font-semibold text-electric underline underline-offset-4">Change car</button></div>
            <p className="font-heading text-2xl font-bold text-white">2. What would you like to add?</p>
            {part ? <>
              <label htmlFor="studio-part" className="sr-only">Kind of part</label>
              <select id="studio-part" value={part.key} onChange={(e) => { setPartKey(e.target.value); setChosen(""); }} className="field mt-3">{parts.map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}</select>
              <ul aria-label={part.name} className="swipe mt-3 lg:mx-0 lg:block lg:min-h-0 lg:flex-1 lg:divide-y lg:divide-carbon lg:overflow-x-hidden lg:overflow-y-auto lg:border-y lg:border-carbon lg:px-0 lg:[scrollbar-width:thin]">
                {usable.filter((p) => part.categories.includes(p.category)).map((p) => {
                  const on = p.id === chosen;
                  return <li key={p.id} className="w-40 lg:w-auto"><button type="button" aria-pressed={on} onClick={() => setChosen(p.id)} className={`flex size-full flex-col gap-2 border p-2 text-left text-sm leading-snug font-medium lg:flex-row lg:items-center lg:gap-3 lg:border-0 ${on ? "border-electric bg-graphite text-electric" : "border-carbon text-white hover:text-electric"}`}>
                    {p.photo && <img src={p.photo} alt="" width={56} height={56} loading="lazy" className="aspect-4/3 w-full shrink-0 object-cover lg:size-14" />}<span className="line-clamp-3 min-w-0 flex-1">{p.name}</span>{on && <Check className="hidden size-5 shrink-0 lg:block" aria-hidden="true" />}
                  </button></li>;
                })}
              </ul>
              <button disabled={!chosen || !!busy} className="btn btn-primary mt-4 min-h-13 w-full shrink-0 text-base">See My Updated Car</button>
            </> : <p className="mt-3">We have not listed a part for this car yet. <ContactButton className="font-semibold text-electric underline underline-offset-4">Ask our team</ContactButton></p>}
          </form>
        )}
      </div>

      <div className="order-1 min-w-0 lg:order-none lg:col-start-1 lg:row-start-2">
        <div ref={stage} role="group" aria-label={car ? `Your ${car.brandName} ${car.modelName}` : "Your car"} aria-busy={!!busy}
          className={`relative mx-auto aspect-3/2 w-full overflow-hidden bg-graphite select-none lg:mx-0 lg:max-w-[max(28rem,calc((var(--free)-16.5rem)*1.5))] ${car && angle !== "inside" ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""}`}
          onPointerDown={(e) => { if (car && !busy && angle !== "inside" && !(e.target as Element).closest("button")) { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); } }}
          onPointerUp={(e) => { const from = drag.current; drag.current = null; if (from !== null && Math.abs(e.clientX - from) > 50) step(e.clientX < from ? 1 : -1); }} onPointerCancel={() => { drag.current = null; }}>
          {car ? (url || plainUrl) && <img key={url ?? plainUrl} src={url ?? plainUrl} alt={`${car.brandName} ${car.modelName} in ${paint}, ${ANGLES[angle].label.toLowerCase()} view${withPart && url === fittedUrl && url ? `, with ${product!.name}` : ""}`} draggable={false} className="absolute inset-0 size-full animate-[fade_.5s] object-cover" />
            : <><img src="/machine/front-1120.webp" alt="" className="absolute inset-0 size-full object-contain opacity-45" /><p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-midnight p-6 pt-16 text-center font-heading text-2xl font-bold text-white sm:text-3xl">Choose your car to see it here</p></>}
          {car && url && !busy && <span className="pointer-events-none absolute top-3 left-3 bg-midnight/85 px-3 py-1.5 text-sm font-semibold text-white">{withPart ? (before ? "Before" : "After") : "AI picture"}</span>}
          {car && !busy && angle !== "inside" && <><button type="button" aria-label="Turn left" onClick={() => step(-1)} className="absolute top-1/2 left-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-midnight/75 text-white hover:bg-midnight hover:text-electric"><ChevronLeft className="size-6" aria-hidden="true" /></button><button type="button" aria-label="Turn right" onClick={() => step(1)} className="absolute top-1/2 right-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-midnight/75 text-white hover:bg-midnight hover:text-electric"><ChevronRight className="size-6" aria-hidden="true" /></button></>}
          {busy && <div className="absolute inset-0 grid place-items-center overflow-hidden bg-midnight/60"><span aria-hidden="true" className="absolute inset-x-0 h-1/3 animate-[scan_2.2s_ease-in-out_infinite_alternate] bg-linear-to-b from-transparent to-electric/35" /><p className="relative bg-midnight/90 px-5 py-3 text-center font-semibold text-white">{busy}<span className="block text-sm font-normal text-silver">This can take up to a minute</span></p></div>}
        </div>
        <p role="status" className="sr-only">{busy || (url ? "Your picture is ready" : "")}</p>
        {car && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div role="group" aria-label="View" className="flex border border-edge">{turn.map((a) => <button key={a} type="button" aria-pressed={a === angle} disabled={!!busy} onClick={() => look(a)} className={`min-h-11 px-4 font-heading text-lg font-semibold uppercase ${a === angle ? "bg-[#fff] text-midnight" : "text-white hover:text-electric"}`}>{ANGLES[a].label}</button>)}</div>
            {angle === "inside" && <button type="button" disabled={!!busy} onClick={() => look("front")} className="btn btn-outline">Back outside</button>}
            {fittedUrl && plainUrl && !busy && <button type="button" onClick={() => setBefore(!before)} className="btn btn-outline">{before ? "Show after" : "Show before"}</button>}
            {fittedUrl && clip && !busy && <button type="button" onClick={listen} className="btn btn-outline">{playing ? <VolumeX className="size-5" aria-hidden="true" /> : <Volume2 className="size-5" aria-hidden="true" />}{playing ? "Stop sound" : "Hear the exhaust"}</button>}
            {fittedUrl && product && !busy && <ContactButton product={product} className="btn btn-primary">Enquire</ContactButton>}
            {fittedUrl && !busy && <a href={`${fittedUrl}?download=my-${car.model}.webp`} className="btn btn-outline"><Download className="size-4" aria-hidden="true" />Save</a>}
          </div>
        )}
        {clip && <audio ref={sound} src={clip.src} preload="none" onEnded={() => setPlaying(false)} />}
        {error && <p role="alert" className="mt-3 border-l-4 border-racing bg-graphite px-4 py-3 text-white">{error} {car && <button type="button" onClick={() => void load(car, angle, fitted, pictures)} className="min-h-11 font-semibold text-electric underline underline-offset-4">Try again</button>}</p>}
        {car && <p className="mt-3 max-w-3xl text-sm">Made by AI to give you an idea. The real car, colour, size and fit can differ.{product && !withPart && " This product cannot be seen from this side."}{clip && fittedUrl && ` ${clip.own ? "The sound is a real recording of this exhaust." : "The sound is a real recording of another valvetronic exhaust."} It will not sound exactly the same on your car.`}{fittedUrl && " Ask our team to confirm the fit before you order."}</p>}
      </div>
    </div>
  );
}
