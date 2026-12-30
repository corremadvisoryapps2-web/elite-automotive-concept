"use client";
import { ArrowLeft, Move3d, Pause } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ContactButton } from "@/components/site/contact";
import { ANGLES, anglesFor, COLOURS, viewsFor, type Angle } from "@/lib/car-studio";
import type { PlannerPart } from "@/lib/data";
import type { Unlock } from "@/lib/preview-types";

/** The edges fade out, so a grey floor or a lamp in the picture does not end in a hard line. */
const FADE = { maskImage: "linear-gradient(to right, transparent, #000 6%, #000 94%, transparent), linear-gradient(to bottom, transparent, #000 16%, #000 88%, transparent)", maskComposite: "intersect" };
const ROUND: Angle[] = ["front", "side", "rear"];

/** The customer's own car with the product they unlocked: every side, before and after, and turning by hand. Mount it with the unlock's id as key. */
export function PreviewStage({ unlock: u, part, onClose, onPicture }: { unlock: Unlock; part: PlannerPart | undefined; onClose: () => void; /** The picture on show, for the summary. */ onPicture: (url: string | null) => void }) {
  const views = part ? viewsFor(part.category, part.name) : [], seen = part ? anglesFor(part.category, part.name) : [], outside = views.length > 1;
  const [angle, setAngle] = useState<Angle>(views[0] ?? "front"), [pictures, setPictures] = useState<Record<string, string>>({}), [before, setBefore] = useState(false), [turning, setTurning] = useState(false), [error, setError] = useState(""), [attempt, setAttempt] = useState(0);
  const have = useRef<Record<string, string>>({}), drag = useRef<number | null>(null), wanted = views.join();
  const plain = pictures[`${angle}-before`], after = pictures[angle], url = (before && plain) || after, ready = views.every((v) => pictures[v]);
  const paint = COLOURS.find((c) => c.key === u.colour)?.name.toLowerCase() ?? u.colour, main = pictures[views[0]];

  useEffect(() => { onPicture(main ?? null); }, [main, onPicture]);
  useEffect(() => {
    const stop = new AbortController();
    (async () => {
      try {
        // The best side first, then the others, so there is something to look at early. The picture without the product exists by then.
        for (const v of wanted.split(",").filter(Boolean)) for (const plainOne of [false, true]) {
          const key = plainOne ? `${v}-before` : v;
          if (have.current[key]) continue;
          const res = await fetch("/api/car-studio", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ unlock: u.id, angle: v, before: plainOne }) });
          const body = await res.json().catch(() => null);
          if (!res.ok || !body?.url) throw new Error(body?.message ?? "Something went wrong. Please try again.");
          have.current = { ...have.current, [key]: body.url, ...(!plainOne && !body.fitted && { [`${v}-before`]: body.url }) }; setPictures(have.current);
        }
      } catch (e) { if (!stop.signal.aborted) setError(e instanceof TypeError ? "No connection. Please check your internet and try again." : (e as Error).message); }
    })();
    return () => stop.abort();
  }, [u.id, wanted, attempt]);
  useEffect(() => {
    if (!turning) return;
    let i = ROUND.indexOf(angle), by = 1;
    const t = setInterval(() => { if (i + by < 0 || i + by > 2) by = -by; i += by; setAngle(ROUND[i]); }, 1400);
    return () => clearInterval(t);
    // It starts from the side on show and then runs by itself.
  }, [turning]);   // eslint-disable-line react-hooks/exhaustive-deps

  const look = (a: Angle) => { setTurning(false); setAngle(a); };
  const step = (by: number) => { if (outside) look(ROUND[(ROUND.indexOf(angle) + by + 3) % 3]); };
  return (
    <div className="min-w-0" id="my-car">
      <div className="flex items-start justify-between gap-4"><div className="min-w-0"><h2 className="font-heading text-2xl leading-tight font-bold text-white sm:text-3xl">{u.product_name}</h2><p className="mt-1">On your {u.car}, {paint}</p></div>
        <button type="button" onClick={onClose} className="btn btn-quiet shrink-0"><ArrowLeft className="size-4" aria-hidden="true" />Close</button></div>
      {!part ? <p className="mt-6 border-l-4 border-electric bg-graphite px-4 py-3 text-white">This product is no longer on our website. Please <ContactButton className="font-semibold text-electric underline underline-offset-4">talk to our team</ContactButton>.</p> : <>
        <div role="group" aria-label={`Your ${u.car} with ${u.product_name}`} aria-busy={!url && !error} className={`relative mx-auto mt-3 aspect-3/2 w-full overflow-hidden select-none lg:max-w-[max(28rem,calc((var(--free)-23rem)*3/2))] ${outside ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""}`}
          onPointerDown={(e) => { if (outside) { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); } }}
          onPointerMove={(e) => { if (drag.current !== null && Math.abs(e.clientX - drag.current) > 70) { step(e.clientX < drag.current ? 1 : -1); drag.current = e.clientX; } }}
          onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
          {/* All finished sides lie on top of each other, so turning the car is smooth. The black background disappears into the page. */}
          {views.map((v) => { const src = (before && pictures[`${v}-before`]) || pictures[v]; return src && <img key={v} src={src} width={1536} height={1024} draggable={false} aria-hidden={v !== angle} alt={v === angle ? `${u.car} in ${paint}, ${ANGLES[v].label.toLowerCase()} view${!before && seen.includes(v) ? `, with ${u.product_name}` : ""}` : ""} style={v === "inside" ? undefined : FADE} className={`absolute inset-0 size-full object-contain transition-opacity duration-500 ${v === angle ? "opacity-100" : "opacity-0"} ${v === "inside" ? "" : "mix-blend-lighten"}`} />; })}
          {!url && <img src={`/machine/paint/${u.colour}-${angle === "inside" ? "side" : angle}-wide.webp`} alt="" draggable={false} className="absolute inset-0 size-full object-contain opacity-25" />}
          {!url && !error && <div className="absolute inset-0 grid place-items-center overflow-hidden"><span aria-hidden="true" className="absolute inset-x-0 h-1/3 animate-[scan_2.2s_ease-in-out_infinite_alternate] bg-linear-to-b from-transparent to-electric/30 motion-reduce:hidden" /><p className="relative bg-midnight/90 px-5 py-3 text-center font-semibold text-white">{`Making the ${ANGLES[angle].label.toLowerCase()} view of your ${u.car}`}<span className="block text-sm font-normal text-silver">This can take up to a minute</span></p></div>}
        </div>
        <p role="status" className="sr-only">{ready ? "All views are ready" : url ? "This view is ready" : ""}</p>
        {error && <p role="alert" className="mt-3 border-l-4 border-racing bg-graphite px-4 py-3 text-white">{error} <button type="button" onClick={() => { setError(""); setAttempt(attempt + 1); }} className="min-h-11 font-semibold text-electric underline underline-offset-4">Try again</button></p>}
        <div className="relative z-10 mt-3 flex flex-wrap items-center gap-2">
          {outside && <div role="group" aria-label="Side of the car" className="flex border border-edge">{ROUND.map((v) => <button key={v} type="button" aria-pressed={v === angle} onClick={() => look(v)} className={`min-h-11 px-3 font-heading text-lg font-semibold uppercase sm:px-5 ${v === angle ? "bg-white text-midnight" : "text-white hover:text-electric"}`}>{ANGLES[v].label}</button>)}</div>}
          {outside && <button type="button" disabled={!ready} aria-pressed={turning} onClick={() => setTurning(!turning)} className="btn btn-primary min-h-11">{turning ? <Pause className="size-5" aria-hidden="true" /> : <Move3d className="size-5" aria-hidden="true" />}{turning ? "Stop" : ready ? "Turn the Car" : "Making all views…"}</button>}
          {seen.includes(angle) && after && plain && <button type="button" aria-pressed={before} onClick={() => setBefore(!before)} className="btn btn-outline">{before ? "Show after" : "Show before"}</button>}
          {after && !seen.includes(angle) && <p className="text-sm text-white">This product cannot be seen from this side.</p>}
          <p className="w-full text-xs leading-relaxed">{outside && ready && "Drag the picture to turn the car. "}Made by AI to give you an idea. The real car, colour, size and fit can differ. <ContactButton className="underline underline-offset-2 hover:text-white">Ask our team</ContactButton> to confirm the fit and the road-use rules before you order.</p>
        </div></>}
    </div>
  );
}
