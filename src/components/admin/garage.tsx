"use client";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { deleteBuild, saveBuild } from "@/lib/actions/garage";
import type { Media, Row } from "@/lib/types";
import { EditButton } from "./lists";
import { MediaField, Thumb } from "./media";
import { Empty } from "./parts";
import { ActionButton, ActionForm, Check, Text } from "./ui";

export type AdminBuild = Row<"builds"> & { before: Media | null; after: Media | null; video: Media | null };
type Choice = { id: string; name: string };

function BuildForm({ b, products, canUpload, close }: { b?: AdminBuild; products: Choice[]; canUpload: boolean; close: () => void }) {
  const [parts, setParts] = useState(b?.product_ids.filter((x) => products.some((p) => p.id === x)) ?? []), [q, setQ] = useState("");
  const hits = q.trim().length < 2 ? [] : products.filter((p) => !parts.includes(p.id) && q.toLowerCase().split(/\s+/).every((w) => p.name.toLowerCase().includes(w))).slice(0, 6);
  return (
    <ActionForm action={saveBuild} onDone={(r) => r.ok && close()} className="space-y-4">
      <input type="hidden" name="id" value={b?.id ?? ""} /><input type="hidden" name="product_ids" value={JSON.stringify(parts)} />
      <div className="grid gap-4 sm:grid-cols-2"><Text label="Name of this build" name="title" defaultValue={b?.title} required maxLength={120} hint="For example: The Blacked-Out Polo" /><Text label="Car" name="car" defaultValue={b?.car} required maxLength={120} hint="For example: Volkswagen Polo 2019" /></div>
      <div className="grid gap-4 sm:grid-cols-2"><MediaField name="before_media_id" label="Before photo" initial={b?.before ?? null} canUpload={canUpload} /><MediaField name="after_media_id" label="After photo (needed)" initial={b?.after ?? null} canUpload={canUpload} /></div>
      <p className="hint">Real customer cars only. Hide the number plate. Photos taken from the same place work best.</p>
      <div><label className="label" htmlFor="b-parts">Parts on this car</label>
        {parts.length > 0 && <ul className="mb-2 space-y-1">{parts.map((x) => <li key={x} className="flex items-center justify-between gap-2 rounded bg-midnight pl-3 text-sm text-white">{products.find((p) => p.id === x)?.name}<button type="button" className="btn btn-quiet size-10 min-h-10 !p-0" aria-label={`Remove ${products.find((p) => p.id === x)?.name}`} onClick={() => setParts(parts.filter((y) => y !== x))}><Trash2 className="size-4" /></button></li>)}</ul>}
        <input id="b-parts" className="field" value={q} placeholder="Type a product name" autoComplete="off" onChange={(e) => setQ(e.target.value)} />
        {hits.length > 0 && <ul className="mt-1 rounded border border-carbon bg-midnight">{hits.map((p) => <li key={p.id}><button type="button" className="min-h-10 w-full px-3 text-left text-sm text-white hover:text-electric" onClick={() => { setParts([...parts, p.id]); setQ(""); }}>{p.name}</button></li>)}</ul>}</div>
      <Text label="What changed" name="details" rows={5} defaultValue={b?.details} maxLength={5000} hint="Start a line with - for a list item." />
      <div className="grid gap-4 sm:grid-cols-2"><Text label="Owner's first name" name="owner_name" defaultValue={b?.owner_name} maxLength={80} /><MediaField name="video_id" label="Video" kind="video" initial={b?.video ?? null} canUpload={canUpload} /></div>
      <Text label="Customer's own words" name="testimonial" rows={3} defaultValue={b?.testimonial} maxLength={1000} hint="Only what the customer really said or wrote." />
      <Check name="has_consent" label="The owner agreed to show this car, name and words" defaultChecked={b?.has_consent} />
      <Check name="is_published" label="Show on website" defaultChecked={b?.is_published} />
    </ActionForm>
  );
}
export function GarageManager({ builds, products, canUpload }: { builds: AdminBuild[]; products: Choice[]; canUpload: boolean }) {
  return (
    <div className="space-y-4">
      <EditButton title="Add customer car" label={<><Plus className="size-4" aria-hidden="true" />Add Customer Car</>} className="btn btn-primary" wide>{(close) => <BuildForm products={products} canUpload={canUpload} close={close} />}</EditButton>
      {builds.length === 0 && <Empty>No customer cars yet. The Elite Garage appears on the homepage when you publish the first one.</Empty>}
      <ul className="space-y-2">{builds.map((b) => <li key={b.id} className="card flex flex-wrap items-center gap-4 p-3">{b.after && <Thumb media={b.after} className="aspect-4/3 w-24" />}<div className="min-w-40 flex-1"><p className="font-medium text-white">{b.title}</p><p className="text-sm">{b.car}, <span className={b.is_published ? "text-in-stock" : "text-limited"}>{b.is_published ? "On the website" : "Hidden"}</span></p></div>
        <div className="flex"><EditButton title={`Edit ${b.title}`} wide>{(close) => <BuildForm b={b} products={products} canUpload={canUpload} close={close} />}</EditButton><ActionButton className="btn btn-quiet size-10 min-h-10 !p-0" label={`Delete ${b.title}`} confirm={`“${b.title}” will be removed from the website.`} action={() => deleteBuild(b.id)}><Trash2 className="size-4" /></ActionButton></div></li>)}</ul>
    </div>
  );
}
