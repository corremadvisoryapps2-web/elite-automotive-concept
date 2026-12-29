"use client";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PARTS } from "@/components/machine/parts";
import { SPOTS } from "@/components/machine/spots";
import { ContactButton } from "@/components/site/contact";
import { ANGLES, anglesFor, COLOURS, seenFrom, type Angle } from "@/lib/car-studio";
import { carName, type Car } from "@/lib/fit";
import { emit } from "@/lib/track";
import type { Chosen } from "./summary";

/** A part the visitor tapped to see on the car. `at` counts the taps. */
export type Wish = { id: string; at: number };
const VIEWS = Object.keys(ANGLES) as Angle[];
/** Real cars are taller and shorter than the concept car, so some marks sit elsewhere. Measured on real pictures. */
const REAL: typeof SPOTS.wide = { ...SPOTS.wide, bonnet: [29, 45], lights: [37, 57], fog: [37, 72], bumper: [25, 73.5], splitter: [28, 81], spoiler: [25, 36], diffuser: [30, 76], exhaust: [37, 83] };
/** The edges fade out, so a grey floor or a lamp in the picture does not end in a hard line. */
const FADE = { maskImage: "linear-gradient(to right, transparent, #000 6%, #000 94%, transparent), linear-gradient(to bottom, transparent, #000 16%, #000 88%, transparent)", maskComposite: "intersect" };

/** The visitor's own car as an AI picture. It is made when the car, colour or side changes. The chosen parts are fitted when the visitor asks for it, because every new picture costs money. */
export function AiStage({ car, colour, items, keys, active, chosen, wish, onPick, onPicture }: { wish: Wish | null; car: Car; colour: string; items: Chosen[]; /** Places with parts for this car. */ keys: string[]; active: string | null; chosen: string[]; onPick: (key: string) => void; /** The picture on show, for the summary. */ onPicture: (url: string | null) => void }) {
  const [angle, setAngle] = useState<Angle>("front"), [pictures, setPictures] = useState<Record<string, string>>({}), [asked, setAsked] = useState(""), [before, setBefore] = useState(false);
  const [error, setError] = useState({ at: "", text: "" }), [attempt, setAttempt] = useState(0), have = useRef<Record<string, string>>({}), drag = useRef<number | null>(null);

  const all = items.map((i) => i.id).sort().join(), here = seenFrom(items, angle), ids = here.map((p) => p.id).join();
  const [granted, setGranted] = useState(wish?.at ?? 0), wanted = items.find((i) => i.id === wish?.id);
  if (wish && wish.at !== granted) {
    setGranted(wish.at); setAsked(all); setBefore(false);
    if (wanted) { const sides = anglesFor(wanted.category, wanted.name); if (!sides.includes(angle)) setAngle(sides[0]); }
  }
  const base = [car.brand, car.model, car.year ?? "", angle === "inside" ? "" : colour, angle].join("|"), fit = ids && asked === all ? `${base}|${ids}` : "";
  const plain = pictures[base], fitted = ids ? pictures[`${base}|${ids}`] : undefined, url = (!before && fitted) || plain;
  const failed = error.at === base + fit ? error.text : "", waiting = !failed && (!plain || (!!fit && !fitted));
  const name = carName(car), paint = COLOURS.find((c) => c.key === colour)!.name.toLowerCase(), can = items.filter((p) => anglesFor(p.category, p.name).length);

  useEffect(() => { onPicture(url ?? null); }, [url, onPicture]);
  useEffect(() => {
    const wanted = [base, fit].filter((k) => k && !have.current[k]), stop = new AbortController();
    if (!wanted.length) return;
    // A short wait, so that a quick look through the colours does not make a picture of each one.
    const timer = setTimeout(async () => {
      try {
        for (const key of wanted) {
          const res = await fetch("/api/car-studio", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brand: car.brand, model: car.model, year: car.year ?? undefined, colour, angle, parts: key === fit ? ids.split(",") : [] }) });
          const body = await res.json().catch(() => null);
          if (!res.ok || !body?.url) throw new Error(body?.message ?? "Something went wrong. Please try again.");
          have.current = { ...have.current, [key]: body.url }; setPictures(have.current);
        }
      } catch (e) { if (!stop.signal.aborted) setError({ at: base + fit, text: e instanceof TypeError ? "No connection. Please check your internet and try again." : (e as Error).message }); }
    }, 700);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [base, fit, ids, attempt, car, colour, angle]);

  const look = (a: Angle) => { setAngle(a); setBefore(false); };
  const show = () => { setAsked(all); setBefore(false); if (!here.length) setAngle(anglesFor(can.at(-1)!.category, can.at(-1)!.name)[0]); emit("car_studio_fit", { brand: car.brand, model: car.model, parts: can.length }); };
  const step = (by: number) => { const turn = VIEWS.slice(0, 3); if (angle !== "inside") look(turn[(turn.indexOf(angle) + by + 3) % 3]); };
  // The best side for a part that cannot be seen from here.
  const others = asked === all ? can.filter((p) => !here.includes(p)).map((p) => anglesFor(p.category, p.name)[0]) : [];
  return (
    <div className="min-w-0" id="my-car">
      <div role="group" aria-label={`Your ${name}`} aria-busy={waiting} className={`relative mx-auto aspect-3/2 w-full overflow-hidden select-none lg:max-w-[max(30rem,calc((var(--free)-19rem)*3/2))] ${angle === "inside" ? "" : "cursor-grab touch-pan-y active:cursor-grabbing"}`}
        onPointerDown={(e) => { if (!(e.target as Element).closest("button")) { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); } }}
        onPointerUp={(e) => { const from = drag.current; drag.current = null; if (from !== null && Math.abs(e.clientX - from) > 50) step(e.clientX < from ? 1 : -1); }} onPointerCancel={() => { drag.current = null; }}>
        {/* The black background of the picture disappears into the page. */}
        {url ? <img key={url} src={url} width={1536} height={1024} alt={`${name} in ${paint}, ${ANGLES[angle].label.toLowerCase()} view${url === fitted ? `, with ${here.map((p) => p.name).join(" and ")}` : ""}`} draggable={false} style={angle === "inside" ? undefined : FADE} className={`absolute inset-0 size-full animate-[fade_.5s] object-contain ${angle === "inside" ? "" : "mix-blend-lighten"}`} />
          : <img src={`/machine/paint/${colour}-${angle === "inside" ? "side" : angle}-wide.webp`} alt={failed ? `Concept car in ${paint}` : ""} draggable={false} className={`absolute inset-0 size-full object-contain ${failed ? "" : "opacity-30"}`} />}
        {!waiting && angle !== "inside" && <div className="pointer-events-none absolute inset-x-0 top-1/2 aspect-video -translate-y-1/2">{PARTS.filter((p) => keys.includes(p.key) && p.view === angle).map((p) => { const on = p.key === active, done = chosen.includes(p.key), [x, y] = REAL[p.key]; return (
          <button key={p.key} type="button" aria-pressed={on} aria-label={`${p.name}${done ? ", chosen" : ""}`} onClick={() => onPick(p.key)} style={{ left: `${x}%`, top: `${y}%` }} className="group pointer-events-auto absolute z-10 grid size-11 -translate-1/2 place-items-center">
            <span className={`grid place-items-center rounded-full border-2 transition-all duration-200 ${done ? "size-7 border-white bg-white text-midnight" : on ? "size-6 border-electric bg-electric" : "size-4 border-white bg-midnight/60 group-hover:size-6 group-hover:border-electric"}`}>{done && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}</span>
            <span className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 bg-midnight px-2 py-1 text-sm font-semibold whitespace-nowrap text-white ${on ? "hidden sm:block" : "hidden group-hover:block group-focus-visible:block"}`}>{p.name}</span>
          </button>); })}</div>}
        {waiting && <div className="absolute inset-0 grid place-items-center overflow-hidden"><span aria-hidden="true" className="absolute inset-x-0 h-1/3 animate-[scan_2.2s_ease-in-out_infinite_alternate] bg-linear-to-b from-transparent to-electric/30 motion-reduce:hidden" /><p className="relative bg-midnight/90 px-5 py-3 text-center font-semibold text-white">{plain ? `Fitting your parts on the ${car.modelName}` : `Getting your ${name} ready`}<span className="block text-sm font-normal text-silver">This can take up to a minute</span></p></div>}
      </div>
      <p role="status" className="sr-only">{waiting ? "Your picture is being made" : url ? "Your picture is ready" : ""}</p>
      {failed && <p role="alert" className="mt-3 border-l-4 border-racing bg-graphite px-4 py-3 text-white">{failed}{!plain && " You see a concept car for now. You can still choose your parts."} <button type="button" onClick={() => { setError({ at: "", text: "" }); setAttempt(attempt + 1); }} className="min-h-11 font-semibold text-electric underline underline-offset-4">Try again</button></p>}
      <div className="relative z-10 mt-3 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Side of the car" className="flex border border-edge">{VIEWS.map((v) => <button key={v} type="button" aria-pressed={v === angle} onClick={() => look(v)} className={`min-h-11 px-2.5 font-heading text-lg font-semibold uppercase sm:px-5 ${v === angle ? "bg-white text-midnight" : "text-white hover:text-electric"}`}>{ANGLES[v].label}</button>)}</div>
        {can.length > 0 && asked !== all && <button type="button" onClick={show} className="btn btn-primary min-h-12 text-base max-sm:w-full"><Sparkles className="size-5" aria-hidden="true" />See {can.length === 1 ? "It" : "Them"} on My Car</button>}
        {fitted && plain && !waiting && <button type="button" onClick={() => setBefore(!before)} className="btn btn-outline">{before ? "Show after" : "Show before"}</button>}
        {others.length > 0 && !waiting && <button type="button" onClick={() => look(others[0])} className="btn btn-quiet">More parts: {ANGLES[others[0]].label.toLowerCase()} view<ArrowRight className="size-4" aria-hidden="true" /></button>}
        <p className="w-full text-xs leading-relaxed">{plain ? "Made by AI to give you an idea. The real car, colour, size and fit can differ. " : ""}{items.length > can.length && "Some of your parts cannot be shown in a picture. "}<ContactButton className="underline underline-offset-2 hover:text-white">Ask our team</ContactButton> to confirm the fit and the road-use rules before you order.</p>
      </div>
    </div>
  );
}
