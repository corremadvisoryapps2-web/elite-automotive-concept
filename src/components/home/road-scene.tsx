"use client";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fileUrl } from "@/lib/media";
import type { Media } from "@/lib/types";
import { WAVEFORMS } from "@/lib/waveforms";

const HORIZON = 0.44, CAR = 1.5;   // height of the horizon, and how far ahead of the camera the car is

/** One frame of an empty road at dusk. `at` is the distance driven, `speed` goes from 0 to 1. Drawn in the browser, so it costs nothing to replay. */
function draw(c: CanvasRenderingContext2D, w: number, h: number, car: HTMLImageElement, at: number, speed: number, time: number) {
  const hy = h * HORIZON, road = w * 0.84, mid = w / 2;
  const x = (side: number, z: number) => mid + (side * road) / z, y = (z: number) => hy + (h - hy) / z;
  const strip = (l: number, r: number, near: number, far: number, colour: string) => { c.fillStyle = colour; c.beginPath(); c.moveTo(x(l, near), y(near)); c.lineTo(x(r, near), y(near)); c.lineTo(x(r, far), y(far)); c.lineTo(x(l, far), y(far)); c.fill(); };
  const sky = c.createLinearGradient(0, 0, 0, hy);
  sky.addColorStop(0, "#070d14"); sky.addColorStop(0.55, "#123247"); sky.addColorStop(0.9, "#5b6f7c"); sky.addColorStop(1, "#c98b5c");
  c.fillStyle = sky; c.fillRect(0, 0, w, hy + 1);
  c.fillStyle = "#0c151c"; c.beginPath(); c.moveTo(0, hy);
  for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * w, hy - h * (0.035 + 0.03 * Math.sin(i * 0.55 + 1) + 0.016 * Math.sin(i * 1.7)));
  c.lineTo(w, hy); c.fill();
  const land = c.createLinearGradient(0, hy, 0, h); land.addColorStop(0, "#1c242a"); land.addColorStop(1, "#0a0e11");
  c.fillStyle = land; c.fillRect(0, hy, w, h - hy);
  // The car keeps to the left lane, as in India. The road is two lanes wide.
  const L = -0.52, M = 0.52, R = 1.56;
  strip(L - 0.09, R + 0.09, 0.9, 80, "#2a2f34"); strip(L, R, 0.9, 80, "#1b1f23");
  strip(L + 0.03, L + 0.055, 0.9, 80, "#c9cdd1"); strip(R - 0.055, R - 0.03, 0.9, 80, "#c9cdd1");
  const every = (gap: number, reach: number, fn: (z: number) => void) => { for (let z = reach - ((at % gap) + gap) % gap; z > 0.55; z -= gap) fn(z); };
  every(2.6, 39, (z) => { if (z + 1 > 0.9) strip(M - 0.014, M + 0.014, Math.max(0.9, z), z + 1, "#eceded"); });
  every(5.2, 57.2, (z) => {
    if (z < 0.8) return;
    for (const side of [L - 0.32, R + 0.32]) {
      const px = x(side, z), base = y(z), tall = (h * 0.95) / z, arm = (side < 0 ? 1 : -1) * tall * 0.2;
      c.strokeStyle = "#39434c"; c.lineWidth = Math.max(1, (w * 0.008) / z); c.beginPath(); c.moveTo(px, base); c.lineTo(px, base - tall); c.lineTo(px + arm, base - tall * 1.02); c.stroke();
      const r = Math.max(1.5, (w * 0.035) / z), glow = c.createRadialGradient(px + arm, base - tall, 0, px + arm, base - tall, r * 3);
      glow.addColorStop(0, "rgba(255,226,170,.95)"); glow.addColorStop(0.25, "rgba(255,206,130,.35)"); glow.addColorStop(1, "rgba(255,206,130,0)");
      c.fillStyle = glow; c.fillRect(px + arm - r * 3, base - tall - r * 3, r * 6, r * 6);
    }
  });
  const beam = c.createRadialGradient(mid, y(2.6), 0, mid, y(2.6), w * 0.3);
  beam.addColorStop(0, "rgba(220,236,245,.24)"); beam.addColorStop(1, "rgba(220,236,245,0)");
  c.save(); c.translate(0, y(2.6)); c.scale(1, 0.32); c.translate(0, -y(2.6)); c.fillStyle = beam; c.fillRect(0, y(2.6) - w * 0.3, w, w * 0.6); c.restore();
  const ground = y(CAR), k = Math.min((w * 0.46) / car.naturalWidth, (h * 0.5) / car.naturalHeight), cw = car.naturalWidth * k, ch = car.naturalHeight * k;
  const bob = Math.sin(time * 13) * h * 0.0016 * (0.3 + speed) + Math.sin(time * 3.1) * h * 0.002 * speed;
  c.save(); c.translate(mid, ground); c.scale(1, 0.13);
  const shade = c.createRadialGradient(0, 0, cw * 0.2, 0, 0, cw * 0.6); shade.addColorStop(0, "rgba(0,0,0,.95)"); shade.addColorStop(0.7, "rgba(0,0,0,.6)"); shade.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = shade; c.beginPath(); c.arc(0, 0, cw * 0.6, 0, 7); c.fill(); c.restore();
  c.drawImage(car, mid - cw / 2, ground - ch + h * 0.008 + bob, cw, ch);
}

/** The customer's car on an empty road, with a real exhaust recording. The road moves faster when the recording gets louder. */
export function RoadScene({ car, sound, title }: { car: string; sound: Media; title: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), audio = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = canvas.current!, c = el.getContext("2d"), a = audio.current!, img = new Image();
    if (!c) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, peaks = WAVEFORMS[sound.path ?? ""];
    let frame = 0, last = 0, at = 0, speed = 0, time = 0;
    const paint = () => { if (img.naturalWidth) draw(c, el.width, el.height, img, at, speed, time); };
    const size = () => { const d = Math.min(devicePixelRatio, 2); el.width = el.clientWidth * d; el.height = el.clientHeight * d; paint(); };
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      const loud = peaks && a.duration ? peaks[Math.min(peaks.length - 1, Math.floor((a.currentTime / a.duration) * peaks.length))] / 100 : 0.5;
      const goal = a.paused ? 0 : 0.35 + loud * 0.65;
      speed += (goal - speed) * (1 - Math.exp(-dt * 2)); at += speed * dt * 17; time += dt;
      paint();
      frame = !a.paused || speed > 0.01 ? requestAnimationFrame(tick) : 0;
    };
    const go = () => { setPlaying(true); if (!still && !frame) { last = 0; frame = requestAnimationFrame(tick); } };
    const stop = () => setPlaying(false);
    img.onload = size; img.src = car;
    const watch = new ResizeObserver(size); watch.observe(el);
    const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) a.pause(); }); seen.observe(el);
    a.addEventListener("play", go); a.addEventListener("pause", stop);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); seen.disconnect(); a.pause(); a.removeEventListener("play", go); a.removeEventListener("pause", stop); };
  }, [car, sound.path]);
  const toggle = () => {
    const a = audio.current!;
    if (!a.paused) return a.pause();
    for (const other of document.querySelectorAll<HTMLVideoElement>("video[data-sound]")) if (other !== a) other.pause();
    a.play().catch(() => setFailed(true));
  };
  return (
    <div className="absolute inset-0">
      <canvas ref={canvas} role="img" aria-label="The car driving on an empty road" className="size-full" />
      {/* A hidden video, so the other exhaust videos on the page pause it, and it pauses them. */}
      <video ref={audio} data-sound="" playsInline loop preload="auto" src={fileUrl(sound.path!)} aria-hidden="true" tabIndex={-1} className="pointer-events-none absolute size-px opacity-0" />
      <button type="button" onClick={toggle} aria-label={playing ? "Stop driving" : "Start driving, with sound"} className="group absolute inset-0 grid place-items-center">
        {!playing && <span className="btn btn-primary min-h-14 text-base group-hover:bg-electric-hi"><Play className="size-5 fill-current" aria-hidden="true" />Start driving</span>}
        {playing && <span className="absolute right-3 bottom-3 grid size-11 place-items-center bg-midnight/80 text-white"><Pause className="size-5" aria-hidden="true" /></span>}
      </button>
      <p className="pointer-events-none absolute top-3 left-3 max-w-[85%] bg-midnight/85 px-3 py-1.5 text-sm text-white">{failed ? "The sound could not be played on this device." : `Real recording: ${title}`}</p>
    </div>
  );
}
