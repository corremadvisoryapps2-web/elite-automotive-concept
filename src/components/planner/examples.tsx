"use client";
import { ArrowUp, ChevronsLeftRight } from "lucide-react";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import type { PlannerPart } from "@/lib/data";

/** Real pictures from this service, made once for a blue Honda City 2018. The key is the file name. */
const EXAMPLES = [["red-black", "front-splitter-side-skirt-set-black-red"], ["red-edge", "gloss-black-splitter-set-red-edge"], ["carbon", "carbon-finish-splitter-set-of-5"], ["gloss", "gloss-black-splitter-set-of-5"]] as const;

/** Before and after with a line to drag, so visitors can see what they get before they pay. Only products that are on the website are shown. */
export function Examples({ parts, price }: { parts: Pick<PlannerPart, "slug" | "name" | "photo">[]; price: string }) {
  const list = EXAMPLES.flatMap(([key, slug]) => { const p = parts.find((x) => x.slug === slug); return p ? [{ key, ...p }] : []; }), [pick, setPick] = useState(0), [at, setAt] = useState(28), now = list[pick];
  if (!now) return null;
  const drag = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)))); };
  return (
    <section id="examples" aria-labelledby="examples-title" className="scroll-mt-20 border-t border-carbon bg-graphite">
      <div className="mx-auto max-w-[100rem] px-5 py-14 sm:px-8 lg:py-20">
        <h2 id="examples-title" className="h-section">See the Difference.</h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed">One Honda City 2018, different splitters. Choose a product and drag the line to compare. We can do the same for your own car{price && `, for ${price} a product`}.</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-10">
          <div>
            {/* Dragging works from any point of the picture. The hidden slider is for the keyboard and screen readers. */}
            <div onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e); }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e); }}
              className="relative aspect-16/9 cursor-ew-resize touch-pan-y overflow-hidden bg-[#b4bac3] select-none has-focus-visible:outline-3 has-focus-visible:outline-white">
              {/* All pictures stay loaded after the first look, so changing the product is instant. */}
              <img src={`/planner/city-${now.key}.webp`} width={1264} height={711} loading="lazy" draggable={false} alt={`After: a blue Honda City 2018 with the ${now.name}`} className="absolute inset-0 size-full object-cover" />
              <img src="/planner/city-before.webp" width={1264} height={711} loading="lazy" draggable={false} alt="Before: the same car without the product" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }} className="absolute inset-0 size-full object-cover" />
              <span className={`absolute top-3 left-3 bg-midnight/85 px-2.5 py-1 text-sm font-semibold text-white transition-opacity ${at < 12 ? "opacity-0" : ""}`}>Before</span><span className={`absolute top-3 right-3 bg-midnight/85 px-2.5 py-1 text-sm font-semibold text-white transition-opacity ${at > 88 ? "opacity-0" : ""}`}>After</span>
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${at}%` }}><span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-white text-midnight shadow-lg"><ChevronsLeftRight className="size-5" /></span></span>
              <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label="Compare before and after" aria-valuetext={`${at}% before, ${100 - at}% after`} className="pointer-events-none absolute inset-0 size-full opacity-0" />
            </div>
            <p className="mt-2 text-xs leading-relaxed">Pictures made by AI from our product photos, to give an idea. The real size, colour and fit can differ.</p>
          </div>
          <div>
            <div role="group" aria-label="Example products" className="grid grid-cols-2 gap-2 lg:grid-cols-1">{list.map((p, i) => (
              <button key={p.key} type="button" aria-pressed={i === pick} onClick={() => setPick(i)} className={`flex min-h-20 items-center gap-3 border p-2 text-left transition-colors max-sm:flex-col max-sm:items-start ${i === pick ? "border-electric bg-midnight text-white" : "border-edge hover:border-white hover:text-white"}`}>
                {p.photo && <img src={p.photo} alt="" width={64} height={64} loading="lazy" className="size-16 shrink-0 object-cover" />}<span className="font-heading text-lg leading-tight font-semibold">{p.name}</span></button>))}</div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2"><a href="#plan-start" className="btn btn-primary min-h-13 px-6 text-base"><ArrowUp className="size-5" aria-hidden="true" />Choose My Car</a><Link href={`/products/${now.slug}`} className="inline-flex min-h-11 items-center font-semibold text-electric underline underline-offset-4">View this product</Link></div>
          </div>
        </div>
      </div>
    </section>
  );
}
