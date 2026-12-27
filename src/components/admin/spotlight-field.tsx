"use client";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { MediaImage } from "@/components/ui/media-image";
import type { Media, SectionItem, SpotPoint } from "@/lib/types";
import { MoveButtons, moved } from "./ui";

export type SpotlightChoice = { name: string; slug: string; photos: Media[] };

/** Up to four spotlight products. Click a photo to mark a detail on it. */
export function SpotlightField({ initial, choices }: { initial: SectionItem[]; choices: SpotlightChoice[] }) {
  const [items, setItems] = useState<SectionItem[]>(initial.filter((i) => i.product));
  const patch = (i: number, x: Partial<SectionItem>) => setItems(items.map((y, j) => (j === i ? { ...y, ...x } : y)));
  return (
    <div>
      <p className="label">Spotlight products</p>
      <p className="hint mb-3">Up to four. Click on a photo to mark a detail, then give it a name. With no products here, the first featured product is shown.</p>
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <ul className="space-y-3">{items.map((item, i) => (
        <li key={i} className="rounded bg-midnight p-3">
          <div className="grid gap-2 sm:grid-cols-[1fr_12rem_auto]">
            <select aria-label={`Spotlight product ${i + 1}`} className="field" value={item.product} onChange={(e) => patch(i, { product: e.target.value, points: [] })}>{choices.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
            <input aria-label={`Short name of spotlight product ${i + 1}`} placeholder="Short name" className="field" maxLength={40} value={item.title} onChange={(e) => patch(i, { title: e.target.value })} />
            <div className="flex"><MoveButtons index={i} count={items.length} name={item.title || "product"} onMove={(to) => setItems(moved(items, i, to))} /><button type="button" className="btn btn-quiet size-10 min-h-10 !p-0" aria-label={`Remove spotlight product ${i + 1}`} onClick={() => setItems(items.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button></div>
          </div>
          <Markers photos={choices.find((c) => c.slug === item.product)?.photos ?? []} points={item.points ?? []} onChange={(points) => patch(i, { points })} />
        </li>
      ))}</ul>
      {items.length < 4 && choices.length > 0 && <button type="button" className="btn btn-outline mt-2" onClick={() => { const c = choices.find((x) => !items.some((y) => y.product === x.slug)) ?? choices[0]; setItems([...items, { title: c.name.slice(0, 40), product: c.slug, points: [] }]); }}><Plus className="size-4" aria-hidden="true" />Add Product</button>}
    </div>
  );
}

function Markers({ photos, points, onChange }: { photos: Media[]; points: SpotPoint[]; onChange: (p: SpotPoint[]) => void }) {
  if (!photos.length) return <p className="mt-3 text-sm text-limited">This product has no published photos, so it is not shown.</p>;
  return (
    <div className="mt-3 space-y-3">
      <div className="flex gap-3 overflow-x-auto">{photos.map((m, n) => (
        <button key={m.id} type="button" aria-label={`Mark a detail on photo ${n + 1}`} disabled={points.length >= 8} className="relative w-56 shrink-0 cursor-crosshair self-start"
          onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(), typed = e.detail === 0; onChange([...points, { label: "Detail", photo: n + 1, x: typed ? 50 : Math.round(((e.clientX - r.left) / r.width) * 100), y: typed ? 50 : Math.round(((e.clientY - r.top) / r.height) * 100) }]); }}>
          <MediaImage media={m} alt="" sizes="224px" className="h-auto w-full" />
          {points.map((p, i) => p.photo === n + 1 && <span key={i} className="absolute grid size-5 -translate-1/2 place-items-center rounded-full bg-electric text-xs font-bold text-midnight" style={{ left: `${p.x}%`, top: `${p.y}%` }}>{i + 1}</span>)}
        </button>
      ))}</div>
      {points.length > 0 && <ol className="grid gap-2 sm:grid-cols-2">{points.map((p, i) => (
        <li key={i} className="flex items-center gap-2"><span className="w-5 text-sm">{i + 1}</span><input aria-label={`Name of detail ${i + 1}`} className="field" maxLength={40} value={p.label} onChange={(e) => onChange(points.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} /><button type="button" className="btn btn-quiet size-10 min-h-10 shrink-0 !p-0" aria-label={`Remove detail ${i + 1}`} onClick={() => onChange(points.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button></li>
      ))}</ol>}
    </div>
  );
}
