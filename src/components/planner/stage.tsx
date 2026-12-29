"use client";
import { Check, Move3d, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PARTS, VIEWS, type Part, type View } from "@/components/machine/parts";
import type { Machine } from "@/components/machine/scene";
import { SPOTS } from "@/components/machine/spots";
import { emit } from "@/lib/track";

const ORDER = Object.keys(VIEWS) as View[];
/** The paint of the still pictures, so that the 3D car has the same colour. */
const PAINT: Record<string, string> = { white: "#f2f3f4", silver: "#b4bac0", grey: "#5b6269", black: "#15181c", red: "#a8161c", blue: "#1c4f9c", orange: "#d4541a", yellow: "#e8b810" };

/** The concept car in the visitor's colour. A mark on it opens the parts for that place, and a tick shows what is chosen. The 3D car loads only when asked for. */
export function PlannerStage({ colour, keys, active, chosen, onPick }: { colour: string; /** Places with parts for this car. */ keys: string[]; active: string | null; chosen: string[]; onPick: (key: string) => void }) {
  const [view, setView] = useState<View>("front"), [mode, setMode] = useState<"photo" | "loading" | "3d" | "failed">("photo"), [last, setLast] = useState(active);
  const canvas = useRef<HTMLCanvasElement>(null), machine = useRef<Machine | null>(null), layer = useRef<HTMLDivElement>(null), drag = useRef<{ x: number; y: number } | null>(null);
  const live = mode === "3d", part = PARTS.find((p) => p.key === active) ?? null;
  // Opening a place from the list turns the car to it.
  if (last !== active) { setLast(active); if (part) setView(part.view); }
  useEffect(() => () => { machine.current?.dispose(); machine.current = null; }, []);
  useEffect(() => { if (live) { machine.current?.focus(part); if (part) machine.current?.view(part.view); } }, [part, live]);
  useEffect(() => { if (live) machine.current?.paint(PAINT[colour]); }, [colour, live]);

  const onMove = useCallback((place: (at: Part["at"]) => { x: number; y: number; hidden: boolean }) => {
    layer.current?.querySelectorAll<HTMLElement>("[data-part]").forEach((el) => { const s = place(PARTS.find((x) => x.key === el.dataset.part)!.at); el.style.left = `${s.x}%`; el.style.top = `${s.y}%`; el.hidden = s.hidden || s.x < 2 || s.x > 98 || s.y < 2 || s.y > 98; });
  }, []);
  const start = async () => {
    setMode("loading"); emit("planner_3d", {});
    try {
      const { createMachine } = await import("@/components/machine/scene"), m = await createMachine(canvas.current!, { url: "/machine/car.glb", view, onMove });
      machine.current?.dispose(); machine.current = m; m.paint(PAINT[colour]); setMode("3d");
    } catch { setMode("failed"); }
  };
  const show = (v: View) => { setView(v); machine.current?.view(v); };

  return (
    <div className="min-w-0">
      <div role="group" aria-label={live ? "3D concept car. Drag to turn it, or use the arrow keys." : "Concept car with places to choose"} tabIndex={live ? 0 : undefined} className={`relative mx-auto aspect-square w-full select-none sm:aspect-video lg:max-w-[calc((var(--free)-9rem)*16/9)] ${live ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""}`}
        onKeyDown={(e) => { const d = { ArrowLeft: -20, ArrowRight: 20 }[e.key]; if (d && live && e.target === e.currentTarget) { e.preventDefault(); machine.current?.turn(-d, 0); } }}
        onPointerDown={(e) => { if (live && !(e.target as Element).closest("button")) { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); } }}
        onPointerMove={(e) => { if (!drag.current) return; machine.current?.turn((e.clientX - drag.current.x) * 0.45, (e.clientY - drag.current.y) * 0.15); drag.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
        {ORDER.map((v) => { const on = v === view && !live; return (
          <picture key={v}><source media="(max-width: 639px)" srcSet={`/machine/paint/${colour}-${v}-tall.webp`} />
            <img src={`/machine/paint/${colour}-${v}-wide.webp`} width={1400} height={788} loading={v === "front" ? "eager" : "lazy"} fetchPriority={v === "front" ? "high" : undefined} decoding="async" draggable={false} alt={on ? `Concept car in ${colour}, ${VIEWS[v].label.toLowerCase()} view` : ""} className={`absolute inset-0 size-full object-contain transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`} /></picture>); })}
        <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full transition-opacity duration-500 ${live ? "opacity-100" : "opacity-0"}`} />
        <div ref={layer}>{PARTS.filter((p) => keys.includes(p.key) && (live || p.view === view)).map((p) => { const on = p.key === active, done = chosen.includes(p.key), w = SPOTS.wide[p.key], t = SPOTS.tall[p.key]; return (
          <button key={`${p.key}${live}`} data-part={p.key} type="button" aria-pressed={on} aria-label={`${p.name}${done ? ", chosen" : ""}`} onClick={() => onPick(p.key)} style={{ "--x": `${w[0]}%`, "--y": `${w[1]}%`, "--tx": `${t[0]}%`, "--ty": `${t[1]}%` } as React.CSSProperties} className="group absolute top-(--ty) left-(--tx) z-10 grid size-11 -translate-1/2 place-items-center sm:top-(--y) sm:left-(--x) [&[hidden]]:hidden">
            <span className={`grid place-items-center rounded-full border-2 transition-all duration-200 ${done ? "size-7 border-white bg-white text-midnight" : on ? "size-6 border-electric bg-electric" : "size-4 border-white bg-midnight/60 group-hover:size-6 group-hover:border-electric"}`}>{done && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}</span>
            <span className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 bg-midnight px-2 py-1 text-sm font-semibold whitespace-nowrap text-white ${on ? "hidden sm:block" : "hidden group-hover:block group-focus-visible:block"}`}>{p.name}</span>
          </button>); })}</div>
      </div>
      <div className="relative z-10 -mt-12 flex flex-wrap items-center gap-2 sm:mt-0">
        <div role="group" aria-label="Side of the car" className="flex border border-edge">{ORDER.map((v) => <button key={v} type="button" aria-pressed={v === view} onClick={() => show(v)} className={`min-h-11 px-3 font-heading text-lg font-semibold uppercase sm:px-6 ${v === view ? "bg-white text-midnight" : "text-white hover:text-electric"}`}>{VIEWS[v].label}</button>)}</div>
        {live ? <button type="button" onClick={() => machine.current?.view(view)} className="btn btn-quiet"><RotateCcw className="size-5" aria-hidden="true" />Turn back</button> : <button type="button" onClick={start} disabled={mode === "loading"} className="btn btn-outline !px-3 sm:!px-5"><Move3d className="size-5" aria-hidden="true" />{mode === "loading" ? "Loading 3D car" : "Turn it in 3D"}</button>}
        <p role="status" className="text-sm empty:hidden">{live ? "Drag the car to turn it." : mode === "failed" ? "3D could not start on this device. The pictures work the same way." : ""}</p>
        <p className="w-full text-xs leading-relaxed">A concept car, not your model. It shows your colour and where each part goes. Fitted parts are not drawn on it, because that would only be a guess. Adapted from <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">Car Concept</a> by Khronos Group, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">CC BY 4.0</a>.</p>
      </div>
    </div>
  );
}
