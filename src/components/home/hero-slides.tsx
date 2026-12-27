"use client";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

const SECONDS = 4;
export type HeroSlide = { key: string; label: string; content: ReactNode };

/** The first screen. Moves to the next slide every 4 seconds; visitors can swipe, choose a slide or pause. */
export function HeroSlides({ slides }: { slides: HeroSlide[] }) {
  const root = useRef<HTMLElement>(null), touch = useRef<{ x: number; y: number } | null>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const many = slides.length > 1, running = many && playing && visible;
  const go = (i: number) => setAt((i + slides.length) % slides.length);

  // Visitors who ask their device for less movement start paused.
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) queueMicrotask(() => setPlaying(false)); }, []);
  useEffect(() => {
    let onScreen = true;
    const update = () => setVisible(onScreen && !document.hidden);
    const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); }, { threshold: 0.3 });
    seen.observe(root.current!);
    document.addEventListener("visibilitychange", update);
    return () => { seen.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setAt((at + 1) % slides.length), SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [running, at, slides.length]);

  return (
    <section ref={root} aria-roledescription={many ? "carousel" : undefined} aria-label="Highlights" className="relative isolate -mt-18 grid overflow-hidden bg-midnight lg:-mt-20"
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        const from = touch.current; touch.current = null;
        if (!from || !many) return;
        const x = e.changedTouches[0].clientX - from.x, y = e.changedTouches[0].clientY - from.y;
        if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) go(at + (x < 0 ? 1 : -1));
      }}>
      {slides.map((s, i) => (
        <div key={s.key} role={many ? "group" : undefined} aria-roledescription={many ? "slide" : undefined} aria-label={many ? `${i + 1} of ${slides.length}: ${s.label}` : undefined} inert={i !== at}
          className={`relative flex min-h-[calc(100svh-5rem)] flex-col justify-end transition-[opacity,visibility] duration-700 [grid-area:1/1] motion-reduce:transition-none lg:min-h-[calc(100svh-4.5rem)] ${i === at ? "z-10 opacity-100" : "invisible opacity-0"}`}>
          {s.content}
        </div>
      ))}
      {many && (
        <div className="absolute inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-[100rem] items-center gap-2 px-5 pb-2 sm:px-8 lg:pb-3">
          {slides.map((s, i) => (
            <button key={s.key} type="button" onClick={() => go(i)} aria-label={`Show slide ${i + 1}: ${s.label}`} aria-current={i === at} className="group flex h-11 flex-1 items-center sm:max-w-28">
              <span className="block h-1 w-full overflow-hidden bg-[#ffffff59] group-hover:bg-[#ffffff99]">
                {i === at && <span key={`${at}-${running}`} className={`block h-full bg-[#fff] ${running ? "origin-left animate-[slide-progress_linear_both]" : ""}`} style={running ? { animationDuration: `${SECONDS}s` } : undefined} />}
              </span>
            </button>
          ))}
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause slides" : "Play slides"} className="ml-1 grid size-11 shrink-0 place-items-center text-[#fff] hover:text-electric">{playing ? <Pause className="size-5 fill-current" aria-hidden="true" /> : <Play className="size-5 fill-current" aria-hidden="true" />}</button>
        </div>
      )}
    </section>
  );
}
