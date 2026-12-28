"use client";
import { Camera, Check, Download, Volume2, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ContactButton } from "@/components/site/contact";
import type { Clip, TryProduct } from "@/lib/data";
import { emit } from "@/lib/track";
import { isHiddenPart, partOf, samplePhoto, SHOTS, shotsFor, TRY_PARTS, type Shot } from "@/lib/try-on";
import { CompareFrame } from "./compare";
import { RoadScene } from "./road-scene";

type Photo = { blob: Blob; url: string };
type Result = { product: string; slot: string; before: string; after?: Photo; road?: Photo };
const ORDER = Object.keys(SHOTS) as Shot[];
/** Photo shapes the AI can return, so before and after line up exactly. */
const SHAPES = [16 / 9, 3 / 2, 4 / 3, 1, 3 / 4, 2 / 3, 9 / 16];

/** Makes the photo small enough to send. It stays on the visitor's device until they ask for a preview. */
async function prepare(file: File): Promise<Photo> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const own = img.width / img.height, shape = SHAPES.reduce((a, b) => (Math.abs(Math.log(b / own)) < Math.abs(Math.log(a / own)) ? b : a));
  const sw = Math.min(img.width, img.height * shape), sh = Math.min(img.height, img.width / shape), k = Math.min(1, 1536 / Math.max(sw, sh));
  const canvas = document.createElement("canvas"); canvas.width = Math.round(sw * k); canvas.height = Math.round(sh * k);
  canvas.getContext("2d")!.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
  img.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.88));
  if (!blob) throw new Error("no picture");
  return { blob, url: URL.createObjectURL(blob) };
}

/** Pick a product, add a photo of the right side of the car, and see it fitted. Without a photo it uses the sample car. */
export function TryOn({ products, general, children }: { products: TryProduct[]; /** A recording that stands for valvetronic exhausts in general. */ general: Clip | null; children: ReactNode }) {
  const parts = TRY_PARTS.filter((p) => products.some((x) => p.categories.includes(x.category)));
  const [productId, setProductId] = useState(products[0].id);
  const [side, setSide] = useState<Shot | null>(null);
  const [photos, setPhotos] = useState<Record<string, Photo>>({});
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState<"fit" | "road" | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [driving, setDriving] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null), stage = useRef<HTMLDivElement>(null), target = useRef<string>("");
  const urls = useRef<string[]>([]), run = useRef<AbortController | null>(null);
  useEffect(() => { const made = urls.current; return () => { run.current?.abort(); made.forEach((u) => URL.revokeObjectURL(u)); }; }, []);

  const product = products.find((p) => p.id === productId)!, part = partOf(product.category)!;
  const shots = shotsFor(product.category, product.name), shot = side && shots.includes(side) ? side : shots[0];
  // Interior parts sit in different places, so each kind keeps its own photo.
  const slotOf = (s: Shot) => (s === "inside" ? `inside-${part.inside ? part.key : "any"}` : s), slot = slotOf(shot);
  const mine = photos[slot], sample = samplePhoto(part, shot), hidden = isHiddenPart(product.category);
  const guide = shot === "inside" ? part.inside!.guide : SHOTS[shot].guide;
  const sound = product.sound ? { media: product.sound, title: product.sound.title || product.name, own: true } : product.category === "valvetronic-exhaust-systems" && general ? { media: general.media, title: general.title, own: false } : null;
  const shown = result && result.product === productId && result.slot === slot && result.before === (mine?.url ?? "") ? result : null;

  const show = () => stage.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  const reset = () => { run.current?.abort(); setBusy(null); setError(""); setDriving(false); };
  const choose = (id: string) => { reset(); setProductId(id); };
  const pick = (key: string) => { target.current = key; input.current!.click(); };
  const add = async (file?: File) => {
    if (!file) return;
    reset();
    try { const p = await prepare(file); urls.current.push(p.url); setPhotos((all) => ({ ...all, [target.current]: p })); }
    catch { setError("This photo could not be opened. Please use a JPG or PNG photo."); }
  };
  const ask = async (step: "fit" | "road", photo: Blob | undefined, signal: AbortSignal) => {
    const body = new FormData();
    body.set("product", productId); body.set("shot", shot); body.set("step", step);
    if (photo) body.set("photo", photo, "car");
    const res = await fetch("/api/try-on", { method: "POST", body, signal });
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.message ?? "Something went wrong. Please try again.");
    const blob = await res.blob(), url = URL.createObjectURL(blob);
    urls.current.push(url);
    return { blob, url };
  };
  const make = async (step: "fit" | "road") => {
    run.current?.abort();
    const stop = (run.current = new AbortController());
    setBusy(step); setError(""); setDriving(false); show();
    emit(step === "fit" ? "try_on" : "try_on_drive", { product: product.slug, own_car: !!mine });
    try {
      // The road uses the finished preview, so the new exhaust is on the car.
      const made = await ask(step, mine && (step === "road" ? shown?.after?.blob ?? mine.blob : mine.blob), stop.signal);
      if (stop.signal.aborted) return;
      const base: Result = { product: productId, slot, before: mine?.url ?? "", after: shown?.after };
      setResult(step === "fit" ? { ...base, after: made } : { ...base, road: made });
      setDriving(step === "road");
    } catch (e) { if (!stop.signal.aborted) setError(e instanceof TypeError ? "No connection. Please check your internet and try again." : (e as Error).message); }
    if (!stop.signal.aborted) setBusy(null);
  };

  const before = mine?.url ?? (sample ? `/try-on/${sample}-1536.webp` : null);
  const view = `absolute inset-0 size-full object-contain`;
  const main = hidden ? "road" : "fit";
  return (
    <div className="grid gap-x-10 gap-y-7 lg:grid-cols-[minmax(0,1fr)_23rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="lg:col-span-2 lg:flex lg:items-end lg:justify-between lg:gap-10">{children}</div>

      <div className="flex min-w-0 flex-col lg:col-start-2 lg:row-start-2 lg:h-[max(22.5rem,calc(var(--free)-14rem))]">
        <label htmlFor="try-part" className="label">1. Choose a part</label>
        <select id="try-part" value={part.key} onChange={(e) => choose(products.find((p) => partOf(p.category)!.key === e.target.value)!.id)} className="field">
          {parts.map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}
        </select>
        <ul aria-label={part.name} className="swipe mt-3 lg:mx-0 lg:block lg:min-h-0 lg:divide-y lg:divide-carbon lg:overflow-x-hidden lg:overflow-y-auto lg:border-y lg:border-carbon lg:px-0 lg:[scrollbar-width:thin]">
          {products.filter((p) => part.categories.includes(p.category)).map((p) => {
            const on = p.id === productId;
            return (
              <li key={p.id} className="w-40 lg:w-auto">
                <button type="button" aria-pressed={on} onClick={() => choose(p.id)} className={`flex size-full flex-col gap-2 border p-2 text-left text-sm leading-snug font-medium lg:flex-row lg:items-center lg:gap-3 lg:border-0 ${on ? "border-electric bg-graphite text-electric" : "border-carbon text-white hover:text-electric"}`}>
                  {p.photo && <img src={p.photo} alt="" width={56} height={56} loading="lazy" className="aspect-4/3 w-full shrink-0 object-cover lg:size-14" />}
                  <span className="line-clamp-3 min-w-0 flex-1">{p.name}</span>
                  {on && <Check className="hidden size-5 shrink-0 lg:block" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid min-w-0 content-start gap-x-3 lg:col-start-1 lg:row-start-2 lg:grid-cols-[7.5rem_minmax(0,1fr)]">
        <div ref={stage} className="relative aspect-3/2 w-full scroll-my-24 overflow-hidden bg-graphite lg:col-start-2 lg:row-start-1 lg:aspect-auto lg:h-[max(15rem,calc(var(--free)-23rem))]" aria-busy={!!busy}>
          {shown?.road && sound && driving ? <RoadScene car={shown.road.url} sound={sound.media} title={sound.title} />
            : shown?.after && before ? <CompareFrame className="absolute inset-0" before={<img src={before} alt="The car before" className={view} />} after={<img src={shown.after.url} alt={`Preview of the car with ${product.name}`} className={view} />} />
            : before ? <img src={before} srcSet={mine ? undefined : `/try-on/${sample}-640.webp 640w, ${before} 1536w`} sizes="(min-width: 1024px) 66vw, 100vw" loading="lazy" alt={mine ? "Your photo" : `Sample car, ${SHOTS[shot].label.toLowerCase()}`} className={view} />
            : <button type="button" onClick={() => pick(slot)} className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-6 text-center text-white hover:text-electric"><Camera className="size-10" aria-hidden="true" /><span className="max-w-xs font-semibold">{guide}</span></button>}
          {!shown && !mine && before && <span className="absolute top-3 left-3 bg-midnight/85 px-3 py-1.5 text-sm font-semibold text-white">Sample car</span>}
          {shown?.after && !driving && !busy && <span className="pointer-events-none absolute top-3 left-3 bg-midnight/85 px-3 py-1.5 text-sm font-semibold text-white">AI preview</span>}
          {busy && <div className="absolute inset-0 grid place-items-center bg-midnight/60"><span className="absolute inset-x-0 h-1/3 animate-[scan_2.2s_ease-in-out_infinite_alternate] bg-linear-to-b from-transparent to-electric/35" aria-hidden="true" /><p className="relative bg-midnight/90 px-5 py-3 text-center font-semibold text-white">{busy === "fit" ? "Fitting it on the car" : "Taking the car to the road"}<span className="block text-sm font-normal text-silver">This can take up to a minute</span></p></div>}
        </div>
        <p role="status" className="sr-only">{busy ? "Making your preview" : shown ? "Your preview is ready" : ""}</p>

        <p className="mt-4 text-sm font-medium text-white lg:col-span-2 lg:row-start-2 lg:mt-3">2. Add your photo: {SHOTS[shot].label.toLowerCase()}. <span className="font-normal text-silver">{guide}</span></p>
        <ul aria-label="Photos of your car" className="mt-2 grid grid-cols-5 gap-2 lg:col-start-1 lg:row-start-1 lg:mt-0 lg:auto-rows-fr lg:grid-cols-1">
          {ORDER.map((s) => {
            const key = slotOf(s), p = photos[key], usable = shots.includes(s), on = s === shot;
            return (
              <li key={s} className="relative">
                <button type="button" aria-current={on || undefined} aria-label={p ? (usable ? `${SHOTS[s].label}: use this photo` : `${SHOTS[s].label}: change photo`) : `${SHOTS[s].label}: add photo`} onClick={() => { if (usable && !on) { reset(); setSide(s); } if (!p || !usable || on) pick(key); }}
                  className={`relative flex h-18 w-full flex-col items-center justify-center gap-1 overflow-hidden border text-xs font-medium lg:h-full ${on ? "border-2 border-electric text-white" : usable ? "border-edge text-white hover:border-electric" : "border-carbon text-silver hover:border-electric"}`}>
                  {p ? <img src={p.url} alt="" className="absolute inset-0 size-full object-cover opacity-70" /> : <Camera className={`size-5 ${on ? "text-electric" : ""}`} aria-hidden="true" />}
                  <span className={p ? "absolute inset-x-0 bottom-0 bg-midnight/85 py-0.5" : ""}>{SHOTS[s].label}</span>
                </button>
                {p && <button type="button" aria-label={`Remove the ${SHOTS[s].label.toLowerCase()} photo`} onClick={() => { reset(); setPhotos((all) => Object.fromEntries(Object.entries(all).filter(([k]) => k !== key))); }} className="absolute -top-2 -right-2 grid size-8 place-items-center rounded-full bg-carbon text-white hover:text-electric"><X className="size-4" aria-hidden="true" /></button>}
              </li>
            );
          })}
        </ul>
        <input ref={input} type="file" accept="image/*" aria-label="Photo of your car" tabIndex={-1} className="sr-only" onChange={(e) => { void add(e.target.files?.[0]); e.target.value = ""; }} />

        <div className="mt-4 flex flex-col gap-3 lg:col-span-2 lg:mt-3 sm:flex-row sm:flex-wrap sm:items-center">
          {shown && !busy ? (
            <>
              {shown.after && sound && (driving ? <button type="button" onClick={() => setDriving(false)} className="btn btn-outline">Back to the picture</button> : <button type="button" onClick={() => (shown.road ? setDriving(true) : void make("road"))} className="btn btn-primary"><Volume2 className="size-5" aria-hidden="true" />Drive and hear it</button>)}
              <ContactButton product={product} className={sound ? "btn btn-outline" : "btn btn-primary"}>Enquire</ContactButton>
              {shown.after && !driving && <a href={shown.after.url} download={`${product.slug}-preview.webp`} className="btn btn-outline"><Download className="size-4" aria-hidden="true" />Save picture</a>}
            </>
          ) : (
            <button type="button" disabled={!!busy || !before || (!!mine && !agreed) || (hidden && !sound)} onClick={() => void make(main)} className="btn btn-primary min-h-12 px-7 text-base">{hidden ? (mine ? "Drive my car and hear it" : "Drive the sample car and hear it") : mine ? "See it on my car" : "See it on the sample car"}</button>
          )}
          {mine && !shown && <label className="flex max-w-md items-start gap-3 text-sm leading-snug"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-electric" />I agree that my photo is sent to an AI service to make the preview. This website does not keep it.</label>}
        </div>
        {error && <p role="alert" className="mt-3 border-l-4 lg:col-span-2 border-racing bg-graphite px-4 py-3 text-white">{error}</p>}
        <p className="mt-3 max-w-3xl text-sm lg:col-span-2">
          {shown ? <>{driving || hidden ? `${sound?.own ? "" : "This is another valvetronic exhaust, not this exact product. "}Every car sounds different, so yours will not sound exactly like this.` : "Made by AI. Real colour, size and fit can differ."}{product.cars.length > 0 && ` Made for ${product.cars.slice(0, 3).join(", ")}. Ask us before ordering it for another car.`}{part.key === "exhaust" && !sound && " We have not recorded this exhaust yet. Ask us for a sound video."}</>
            : <>The sample car is adapted from <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">Car Concept</a> by Khronos Group, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">CC BY 4.0</a>.</>}
        </p>
      </div>
    </div>
  );
}
