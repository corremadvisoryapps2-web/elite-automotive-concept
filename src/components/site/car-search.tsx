"use client";
import { Search } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { carEntries, findCars, type Car } from "@/lib/car-search";
import type { VehicleOption } from "@/lib/data";
import { ContactButton } from "./contact";

/** Type a car instead of looking through the lists. Arrow keys, Enter and Escape work as in any search box. */
export function CarSearch({ vehicles, onPick, small }: { vehicles: VehicleOption[]; onPick: (car: Car) => void; small?: boolean }) {
  const id = useId(), list = useRef<HTMLUListElement>(null);
  const [text, setText] = useState(""), [open, setOpen] = useState(false), [at, setAt] = useState(0);
  const entries = useMemo(() => carEntries(vehicles), [vehicles]);
  const cars = useMemo(() => findCars(entries, text), [entries, text]);
  const shown = open && text.trim() !== "";
  const pick = (car: Car) => { setText(""); setOpen(false); onPick(car); };
  const move = (to: number) => { const n = (to + cars.length) % cars.length; setAt(n); list.current?.children[n]?.scrollIntoView({ block: "nearest" }); };
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && text.trim()) { e.preventDefault(); if (shown && cars[at]) pick(cars[at]); else setOpen(true); }
    else if (e.key === "Escape" && shown) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && text.trim() && cars.length) { e.preventDefault(); if (shown) move(at + (e.key === "ArrowDown" ? 1 : -1)); else setOpen(true); }
  };
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <Search className={`pointer-events-none absolute left-3.5 size-5 text-electric ${small ? "top-3" : "top-4"}`} aria-hidden="true" />
      <input type="text" role="combobox" aria-label="Search your car" aria-autocomplete="list" aria-expanded={shown && cars.length > 0} aria-controls={id} aria-activedescendant={shown && cars[at] ? `${id}-${at}` : undefined}
        placeholder={small ? "Search your car" : "Search your car, e.g. Creta"} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" maxLength={60} value={text}
        onChange={(e) => { setText(e.target.value); setAt(0); setOpen(true); list.current?.scrollTo(0, 0); }} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={keys}
        className={small ? "field pl-11 lg:text-sm" : "min-h-13 w-full rounded border border-edge bg-[#fff] py-2 pr-4 pl-11 font-sans text-base text-[#050505] placeholder:text-[#5a636d] focus:border-electric"} />
      <div className={`absolute inset-x-0 top-full z-30 mt-1.5 rounded border border-carbon bg-[#fff] text-[#050505] shadow-[0_1.5rem_3rem_rgb(5_5_5/.25)] ${shown ? "" : "hidden"}`}>
        <ul ref={list} id={id} role="listbox" aria-label="Cars" className={`max-h-72 overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin] ${cars.length ? "" : "hidden"}`}>
          {cars.map((c, i) => (
            <li key={c.brand + c.model} id={`${id}-${i}`} role="option" aria-selected={i === at} onPointerDown={(e) => e.preventDefault()} onPointerMove={() => at !== i && setAt(i)} onClick={() => pick(c)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-sm px-3 py-1.5 text-base lg:min-h-10 lg:text-[.9375rem] ${i === at ? "bg-[#006b9e] text-[#fff]" : ""}`}>
              {c.name}{!c.model && <span className="shrink-0 text-xs">All models</span>}
            </li>
          ))}
        </ul>
        {shown && cars.length === 0 && <div className="p-4 text-base"><p>We could not find “{text.trim()}” in our list.</p><ContactButton className="mt-1 min-h-11 font-semibold text-[#006b9e] underline underline-offset-4">Ask us about your car</ContactButton></div>}
      </div>
      <p role="status" className="sr-only">{shown ? (cars.length ? `${cars.length} ${cars.length === 1 ? "car" : "cars"} found` : "No car found") : ""}</p>
    </div>
  );
}
