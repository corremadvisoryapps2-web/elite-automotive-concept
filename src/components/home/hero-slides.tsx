"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

const SECONDS = 4;
export type HeroSlide = { key: string; label: string; content: ReactNode };

/** The first screen. Moves to the next slide every 4 seconds; visitors can also swipe. */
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
        // Not visible on the page. Appears only for people who move through it with a keyboard or a screen reader.
        <div className="sr-only z-20 focus-within:not-sr-only focus-within:absolute focus-within:right-5 focus-within:bottom-2 focus-within:flex focus-within:gap-2">
          <button type="button" onClick={() => setPlaying(!playing)} className="btn btn-primary">{playing ? "Pause slides" : "Play slides"}</button>
          <button type="button" onClick={() => go(at + 1)} className="btn btn-primary">Next slide</button>
        </div>
      )}
    </section>
  );
}
