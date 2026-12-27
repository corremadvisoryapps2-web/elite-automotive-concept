"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MediaImage } from "@/components/ui/media-image";
import { thumbUrl } from "@/lib/media";
import type { Media } from "@/lib/types";

export type Slide = { id: string; media: Media; name?: string; href?: string };

/** One large photo at a time. Swipe on a phone, or use the arrows. Photos load only when they are about to be seen. */
export function PhotoSlider({ slides, label, className = "" }: { slides: Slide[]; label: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null), track = useRef<HTMLUListElement>(null);
  const goal = useRef<number | null>(null);          // where an arrow click is heading, until it arrives
  const [at, setAt] = useState(0);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); seen.disconnect(); } }, { rootMargin: "400px" });
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);
  const go = (step: number) => {
    const next = (at + step + slides.length) % slides.length, el = track.current!;
    goal.current = next; setAt(next);
    el.scrollTo({ left: next * el.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const onScroll = () => {
    const el = track.current!, i = Math.round(el.scrollLeft / el.clientWidth);
    if (goal.current !== null && goal.current !== i) return;
    goal.current = null; setAt(i);
  };
  const release = () => { goal.current = null; };
  const now = slides[at], button = "grid w-14 place-items-center border-l border-[#2b3038] text-[#fff] sm:w-18 transition-colors hover:bg-[#006b9e]";
  return (
    <div ref={root} role="group" aria-roledescription="carousel" aria-label={label} className="flex min-w-0 flex-col overflow-hidden">
      <ul ref={track} tabIndex={0} aria-label={`${label}, photos`} onScroll={onScroll} onPointerDown={release} onWheel={release} onKeyDown={release} className={`flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}>
        {slides.map((s, i) => {
          const ready = near && Math.abs(i - at) <= 1;
          const photo = <MediaImage media={s.media} loading={ready ? "eager" : "lazy"} alt={s.media.alt || s.name || label} sizes="(min-width: 1024px) 54vw, 100vw" className={`relative size-full ${s.href ? "object-contain" : "object-cover"}`} />;
          return (
            <li key={s.id} className="relative size-full shrink-0 snap-start snap-always overflow-hidden">
              {/* The photo's own plain corner, blurred, fills the space around it, so the whole product stays visible. */}
              {s.href && near && <span aria-hidden="true" className="absolute -inset-16 blur-3xl" style={{ background: `0 0 / 900% auto url("${thumbUrl(s.media, 480)}")` }} />}
              {s.href ? <Link href={s.href} tabIndex={-1} draggable={false} className="block size-full">{photo}</Link> : photo}
            </li>
          );
        })}
      </ul>
      {slides.length > 1 && (
        <div className="flex min-h-18 items-stretch justify-between gap-3 bg-[#050505]">
          <p aria-live="polite" className="flex min-w-0 flex-1 items-center gap-4 px-5 py-3 text-sm leading-snug text-[#fff] sm:px-8">
            <span className="shrink-0 tabular-nums">{at + 1} / {slides.length}</span>
            {now.href && <Link href={now.href} className="font-semibold text-[#fff] underline underline-offset-4 hover:text-[#00b4ea] sm:text-base">{now.name}</Link>}
          </p>
          <div className="flex shrink-0">
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={button}><ArrowLeft className="size-6" aria-hidden="true" /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className={button}><ArrowRight className="size-6" aria-hidden="true" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
