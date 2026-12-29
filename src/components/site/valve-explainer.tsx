"use client";
import { useState } from "react";

const STATES = {
  open: { title: "Valve open", text: "More gas takes the direct path past the silenced chamber. The note is fuller and louder.", note: "Best kept for places where a louder car is allowed, such as a track day or a private event." },
  closed: { title: "Valve closed", text: "The flap blocks the direct path, so the gas goes through the silenced chamber. The car is quieter.", note: "Quieter is not the same as approved. The noise, emission and vehicle rules apply in both positions." },
};

/** Shows the two paths inside a valvetronic muffler. A drawing to explain the idea, not a technical drawing of one product. */
export function ValveExplainer() {
  const [open, setOpen] = useState(true), s = STATES[open ? "open" : "closed"];
  const flow = "[stroke-dasharray:10_12] motion-safe:animate-[flow_1s_linear_infinite]";
  return (
    <section aria-labelledby="valve" className="border-y border-carbon bg-graphite/50">
      <div className="wrap grid items-center gap-8 py-12 lg:grid-cols-[1.2fr_1fr] lg:gap-14 lg:py-16">
        <svg viewBox="0 0 640 260" role="img" aria-label={`${s.title}: ${s.text}`} className="w-full">
          <path d="M0 130H120" className="stroke-carbon" strokeWidth="46" /><path d="M520 130H640" className="stroke-carbon" strokeWidth="46" />
          <rect x="110" y="24" width="420" height="212" rx="34" className="fill-midnight stroke-silver/50" strokeWidth="3" />
          <path d="M150 92H490" className="stroke-carbon" strokeWidth="40" strokeLinecap="round" />
          <g className="stroke-silver/40" strokeWidth="3"><path d="M230 150v50M310 140v50M390 150v50" /></g>
          <path d="M0 130H110C150 130 140 92 180 92H460C500 92 490 130 530 130H640" fill="none" strokeWidth="6" className={`stroke-electric transition-opacity duration-500 ${flow} ${open ? "opacity-100" : "opacity-0"}`} />
          <path d="M0 130H110C150 130 150 176 200 176H270C290 176 290 162 310 162S340 176 350 176H440C490 176 490 130 530 130H640" fill="none" strokeWidth="6" className={`stroke-silver transition-opacity duration-500 ${flow} ${open ? "opacity-25" : "opacity-100"}`} />
          <g style={{ transform: `rotate(${open ? 0 : 90}deg)`, transformOrigin: "320px 92px" }} className="transition-transform duration-500"><path d="M302 92H338" className="stroke-racing" strokeWidth="8" strokeLinecap="round" /></g>
          <circle cx="320" cy="92" r="5" className="fill-white" />
        </svg>
        <div>
          <h2 id="valve" className="h-section">How the Valve Works.</h2>
          <div role="group" aria-label="Valve position" className="mt-6 inline-flex border border-silver/40">{([["Open", true], ["Closed", false]] as const).map(([label, v]) => <button key={label} type="button" aria-pressed={open === v} onClick={() => setOpen(v)} className={`min-h-12 px-7 font-heading text-lg font-bold uppercase ${open === v ? "bg-[#fff] text-midnight" : "text-white hover:text-electric"}`}>{label}</button>)}</div>
          <div aria-live="polite" className="mt-6 min-h-40 max-w-md leading-relaxed"><p className="text-lg text-white">{s.text}</p><p className="mt-3 text-sm">{s.note}</p></div>
        </div>
      </div>
    </section>
  );
}
