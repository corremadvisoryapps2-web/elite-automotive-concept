"use client";
import { ArrowRight, Move3d, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ContactButton } from "@/components/site/contact";
import { emit } from "@/lib/track";
import { PAINTS, VIEWS, type Part, type View } from "./parts";
import type { Machine } from "./scene";
import { SPOTS } from "./spots";

export type MachinePart = Part & { href: string; count: number; products: { id: string; name: string; slug: string; photo: string | null; outOfStock: boolean }[] };
const ORDER = Object.keys(VIEWS) as View[];

/** Tap a part of the car to see the real products for it. Starts as pictures, which work on every device; the 3D car loads only when asked for. */
export function ExploreMachine({ parts }: { parts: MachinePart[] }) {
  const [view, setView] = useState<View>("front");
  const [key, setKey] = useState<string | null>(null);
  const [mode, setMode] = useState<"photo" | "loading" | "3d" | "failed">("photo");
  const [paint, setPaint] = useState("silver");
  const canvas = useRef<HTMLCanvasElement>(null), machine = useRef<Machine | null>(null), layer = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const part = parts.find((p) => p.key === key) ?? null;
  const live = mode === "3d";

  useEffect(() => () => { machine.current?.dispose(); machine.current = null; }, []);
  useEffect(() => { if (live) machine.current?.focus(part); }, [part, live]);

  const show = (v: View) => { setView(v); if (part && part.view !== v) setKey(null); machine.current?.view(v); };
  const pick = (p: MachinePart) => {
    setKey(p.key); setView(p.view); machine.current?.view(p.view);
    emit("machine_part", { part: p.key });
    // On phones the products open below the car, so bring them into view.
    if (innerWidth < 1024) requestAnimationFrame(() => { const r = panel.current?.getBoundingClientRect(); if (r && r.top > innerHeight * 0.72) panel.current!.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); });
  };

  const onMove = useCallback((place: (at: Part["at"]) => { x: number; y: number; hidden: boolean }) => {
    layer.current?.querySelectorAll<HTMLElement>("[data-part]").forEach((el) => {
      const p = parts.find((x) => x.key === el.dataset.part)!, s = place(p.at);
      el.style.left = `${s.x}%`; el.style.top = `${s.y}%`; el.hidden = s.hidden || s.x < 2 || s.x > 98 || s.y < 2 || s.y > 98;
    });
  }, [parts]);
  const start = async () => {
    setMode("loading"); emit("machine_3d", {});
    try {
      const { createMachine } = await import("./scene");
      const m = await createMachine(canvas.current!, { url: "/machine/car.glb", view, onMove });
      machine.current?.dispose(); machine.current = m;
      m.paint(PAINTS.find((p) => p.key === paint)!.colour);
      setMode("3d");
    } catch { setMode("failed"); }
  };

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:[--row:clamp(2.25rem,calc((var(--free)-5rem)/12),3rem)] lg:items-start xl:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="-mt-14 min-w-0 sm:-mt-10 lg:-mt-20">
        <div role="group" aria-label={live ? "3D car. Drag to turn it, or use the arrow keys." : "Car with parts to choose"} tabIndex={live ? 0 : undefined}
          className={`relative mx-auto aspect-square w-full select-none sm:aspect-video lg:max-w-[calc((var(--free)-12svh-4rem)*16/9)] ${live ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""}`}
          onKeyDown={(e) => { const d = { ArrowLeft: -20, ArrowRight: 20 }[e.key]; if (d && live && e.target === e.currentTarget) { e.preventDefault(); machine.current?.turn(-d, 0); } }}
          onPointerDown={(e) => { if (live && !(e.target as Element).closest("button")) { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); } }}
          onPointerMove={(e) => { if (!drag.current) return; machine.current?.turn((e.clientX - drag.current.x) * 0.45, (e.clientY - drag.current.y) * 0.15); drag.current = { x: e.clientX, y: e.clientY }; }}
          onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
          {ORDER.map((v) => (
            <picture key={v}>
              <source media="(max-width: 639px)" srcSet={`/machine/${v}-tall-800.webp`} />
              <img src={`/machine/${v}-1120.webp`} srcSet={`/machine/${v}-1120.webp 1120w, /machine/${v}-1920.webp 1920w`} sizes="(min-width: 1024px) 66vw, 100vw" width={1920} height={1080} loading="lazy" decoding="async" draggable={false}
                alt={v === view && !live ? `Silver concept car, ${VIEWS[v].label.toLowerCase()} view` : ""} className={`absolute inset-0 size-full object-contain transition-opacity duration-500 ${v === view && !live ? "opacity-100" : "opacity-0"}`} />
            </picture>
          ))}
          <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full transition-opacity duration-500 ${live ? "opacity-100" : "opacity-0"}`} />
          <div ref={layer}>
            {parts.filter((p) => live || p.view === view).map((p) => {
              const on = p.key === key, w = SPOTS.wide[p.key], t = SPOTS.tall[p.key];
              return (
                <button key={`${p.key}${live}`} data-part={p.key} type="button" aria-pressed={on} aria-label={p.name} onClick={() => pick(p)} style={{ "--x": `${w[0]}%`, "--y": `${w[1]}%`, "--tx": `${t[0]}%`, "--ty": `${t[1]}%` } as React.CSSProperties}
                  className="group absolute top-(--ty) left-(--tx) z-10 grid size-11 -translate-1/2 place-items-center sm:top-(--y) sm:left-(--x) [&[hidden]]:hidden">
                  <span className={`block rounded-full border-2 transition-all duration-200 ${on ? "size-6 border-electric bg-electric shadow-[0_0_0_6px_#00b4e640]" : "size-4 border-white bg-midnight/60 group-hover:size-6 group-hover:border-electric"}`} />
                  <span className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 bg-midnight/90 px-2 py-1 text-sm font-semibold whitespace-nowrap text-white ${on ? "hidden sm:block" : "hidden group-hover:block group-focus-visible:block"}`}>{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 -mt-14 flex flex-wrap items-center gap-x-2 gap-y-3 px-5 sm:mt-0 sm:gap-x-5 sm:px-8 lg:-mt-8">
          <div role="group" aria-label="Side of the car" className="flex border border-edge">
            {ORDER.map((v) => <button key={v} type="button" aria-pressed={v === view} onClick={() => show(v)} className={`min-h-11 px-3 font-heading text-lg font-semibold uppercase transition-colors sm:px-6 ${v === view ? "bg-white text-midnight" : "text-white hover:text-electric"}`}>{VIEWS[v].label}</button>)}
          </div>
          {!live && <button type="button" onClick={start} disabled={mode === "loading"} className="btn btn-outline !px-3 sm:!px-5"><Move3d className="size-5" aria-hidden="true" />{mode === "loading" ? "Loading 3D car" : "Turn it in 3D"}</button>}
          {live && (
            <div role="group" aria-label="Paint colour" className="flex items-center gap-1">
              {PAINTS.map((c) => <button key={c.key} type="button" aria-pressed={paint === c.key} aria-label={`${c.name} paint`} onClick={() => { setPaint(c.key); machine.current?.paint(c.colour); }} className="grid size-11 place-items-center"><span className={`block size-7 rounded-full border-2 ${paint === c.key ? "border-electric" : "border-edge"}`} style={{ background: c.colour }} /></button>)}
              <button type="button" onClick={() => machine.current?.view(view)} aria-label="Turn the car back" className="grid size-11 place-items-center text-silver hover:text-white"><RotateCcw className="size-5" aria-hidden="true" /></button>
            </div>
          )}
          <p role="status" className="text-sm empty:hidden">{live ? "Drag the car to turn it." : mode === "failed" ? "3D could not start on this device. The pictures work the same way." : ""}</p>
          <p className="w-full text-xs">Concept car for illustration. Adapted from <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">Car Concept</a> by Khronos Group, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">CC BY 4.0</a>.</p>
        </div>
      </div>

      <div ref={panel} className="px-5 pt-6 sm:px-8 lg:-mt-[calc(clamp(3rem,min(6.2vw,12svh),8.5rem)*0.86+2.5rem)] lg:pt-0 lg:pr-8 lg:pl-0" aria-live="polite">
        {part ? (
          <div key={part.key} className="weave animate-[rise_.3s_ease-out] border-t-4 border-electric p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-heading text-4xl leading-[0.95] font-bold uppercase">{part.name}</h3>
              <button type="button" onClick={() => setKey(null)} aria-label="Close this part" className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center text-silver hover:text-white"><X className="size-5" aria-hidden="true" /></button>
            </div>
            <p className="mt-3 leading-relaxed">{part.text}</p>
            <ul className="mt-5 divide-y divide-carbon border-y border-carbon">
              {part.products.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <Link href={`/products/${p.slug}`} className="group flex min-w-0 flex-1 items-center gap-3">
                    {p.photo ? <img src={p.photo} alt="" width={64} height={64} loading="lazy" className="size-16 shrink-0 object-cover" /> : <span className="size-16 shrink-0 bg-carbon" />}
                    <span className="line-clamp-3 leading-snug font-semibold sm:line-clamp-2 text-white group-hover:text-electric">{p.name}</span>
                  </Link>
                  <ContactButton product={p} className="btn btn-outline shrink-0 !px-3">Enquire<span className="sr-only"> about {p.name}</span></ContactButton>
                </li>
              ))}
            </ul>
            <Link href={part.href} className="btn btn-primary mt-5 w-full">{part.categories.length === 1 && part.count > part.products.length ? `See all ${part.count}` : "Explore this range"}<ArrowRight className="size-4" aria-hidden="true" /></Link>
          </div>
        ) : (
          <ul className="swipe sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 lg:block lg:border-t lg:border-carbon" aria-label="Parts of the car">
            {parts.map((p) => (
              <li key={p.key} className="lg:border-b lg:border-carbon">
                <button type="button" onClick={() => pick(p)} className="flex min-h-11 items-center justify-between gap-4 border border-edge px-3.5 text-left text-sm font-medium text-white hover:text-electric lg:min-h-(--row) lg:w-full lg:border-0 lg:px-0 lg:font-heading lg:text-xl lg:font-semibold">{p.name}<span className="hidden text-base font-normal text-silver lg:block">{p.count}</span></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
