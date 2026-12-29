"use client";
import { Camera, Plus, Trash2 } from "lucide-react";
import { deleteBuild, saveBuild } from "@/lib/actions/garage";
import type { Media, Row } from "@/lib/types";
import { EditButton } from "./lists";
import { MediaField, Thumb } from "./media";
import { Empty } from "./parts";
import { ProductPicker, type Choice } from "./product-picker";
import { ActionButton, ActionForm, Check, Text } from "./ui";

export type AdminBuild = Row<"builds"> & { before: Media | null; after: Media | null; video: Media | null; installVideo: Media | null };

function BuildForm({ b, products, canUpload, close }: { b?: AdminBuild; products: Choice[]; canUpload: boolean; close: () => void }) {
  return (
    <ActionForm action={saveBuild} onDone={(r) => r.ok && close()} className="space-y-4">
      <input type="hidden" name="id" value={b?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2"><Text label="Name of this build" name="title" defaultValue={b?.title} required maxLength={120} hint="For example: The Blacked-Out Polo" /><Text label="Cost or price range" name="cost" defaultValue={b?.cost} maxLength={120} hint="Only a real amount. For example: ₹45,000 to ₹60,000" /></div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4"><Text label="Brand" name="brand" defaultValue={b?.brand} required maxLength={60} /><Text label="Model" name="model" defaultValue={b?.model} required maxLength={60} /><Text label="Variant" name="variant" defaultValue={b?.variant} maxLength={60} /><Text label="Year" name="year" inputMode="numeric" defaultValue={b?.year ?? ""} maxLength={4} /></div>
      <div className="grid gap-4 sm:grid-cols-2"><MediaField name="before_media_id" label="Before photo" initial={b?.before ?? null} canUpload={canUpload} /><MediaField name="after_media_id" label="After photo (needed to publish)" initial={b?.after ?? null} canUpload={canUpload} /></div>
      <p className="hint">Real customer cars only. Hide the number plate. Photos taken from the same place work best.</p>
      <ProductPicker id="b-parts" label="Parts on this car" products={products} initial={b?.product_ids} />
      <Text label="What changed" name="details" rows={5} defaultValue={b?.details} maxLength={5000} hint="Start a line with - for a list item." />
      <Text label="How it was fitted" name="installation" rows={4} defaultValue={b?.installation} maxLength={5000} hint="For example: how long it took and what the workshop did." />
      <div className="grid gap-4 sm:grid-cols-2"><Text label="Owner's first name" name="owner_name" defaultValue={b?.owner_name} maxLength={80} /><MediaField name="video_id" label="Video of the car" kind="video" initial={b?.video ?? null} canUpload={canUpload} /><MediaField name="install_video_id" label="Video of the fitting" kind="video" initial={b?.installVideo ?? null} canUpload={canUpload} /></div>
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
      <details className="card p-5" open={!builds.some((b) => b.is_published)}><summary className="cursor-pointer font-heading text-xl font-bold text-white">What we need for each car</summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5"><li>A photo before and a photo after, taken from the same place, in daylight, with the number plate hidden.</li><li>Brand, model, variant and year.</li><li>The parts you fitted, and what it cost.</li><li>The owner&apos;s permission, first name and, if they like, a few words of their own.</li><li>A short video of the fitting or the finished car, if you have one.</li></ul></details>
      {builds.length === 0 && <Empty>No customer cars yet. The Elite Garage appears on the homepage when you publish the first one.</Empty>}
      <ul className="space-y-2">{builds.map((b) => <li key={b.id} className="card flex flex-wrap items-center gap-4 p-3">{b.after ? <Thumb media={b.after} className="aspect-4/3 w-24" /> : <span className="grid aspect-4/3 w-24 place-items-center bg-midnight"><Camera className="size-5" aria-hidden="true" /></span>}<div className="min-w-40 flex-1"><p className="font-medium text-white">{b.title}</p><p className="text-sm">{b.car}, <span className={b.is_published ? "text-in-stock" : "text-limited"}>{b.is_published ? "On the website" : b.after ? "Hidden" : "Hidden, photos needed"}</span></p></div>
        <div className="flex"><EditButton title={`Edit ${b.title}`} wide>{(close) => <BuildForm b={b} products={products} canUpload={canUpload} close={close} />}</EditButton><ActionButton className="btn btn-quiet size-10 min-h-10 !p-0" label={`Delete ${b.title}`} confirm={`“${b.title}” will be removed from the website.`} action={() => deleteBuild(b.id)}><Trash2 className="size-4" /></ActionButton></div></li>)}</ul>
    </div>
  );
}
