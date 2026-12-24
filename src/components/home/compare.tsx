"use client";
import { useState, type ReactNode } from "react";

/** Drag, tap or use the arrow keys to move between two pictures of the same car. */
export function Compare({ before, after, label, className = "aspect-4/3" }: { before: ReactNode; after: ReactNode; label: string; className?: string }) {
  const [at, setAt] = useState(50);
  return (
    <div className={`relative isolate overflow-hidden bg-midnight has-focus-visible:outline-2 has-focus-visible:outline-electric ${className}`}>
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>{before}</div>
      <span className="absolute bottom-0 left-0 bg-[#050505] px-4 py-2 font-heading text-lg leading-none font-semibold text-[#fff] uppercase">Before</span>
      <span className="absolute right-0 bottom-0 bg-[#050505] px-4 py-2 font-heading text-lg leading-none font-semibold text-[#fff] uppercase">After</span>
      <div className="pointer-events-none absolute inset-y-0 w-px bg-[#fff]" style={{ left: `${at}%` }}>
        <span className="absolute top-1/2 left-1/2 flex h-12 w-9 -translate-1/2 items-center justify-center gap-1 bg-racing" aria-hidden="true"><i className="h-5 w-0.5 bg-[#fff]" /><i className="h-5 w-0.5 bg-[#fff]" /></span>
      </div>
      <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label={`Compare before and after: ${label}`} className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}
