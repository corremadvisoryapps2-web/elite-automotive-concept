"use client";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { deleteCollection, saveCollection } from "@/lib/actions/collections";
import type { Collection } from "@/lib/data";
import { EditButton } from "./lists";
import { MediaField, Thumb } from "./media";
import { ProductPicker, type Choice } from "./product-picker";
import { ActionButton, ActionForm, Check, Text } from "./ui";

const LOOKS = { carbon: "Carbon: dark, close-up photo, woven background", performance: "Performance: red, big numbers", black: "Black: only black and white", interior: "Interior: light and calm", european: "European: white, wide photo, thin lines", garage: "Garage: loud, mixed sizes" };
function CollectionForm({ c, products, canUpload, close }: { c?: Collection; products: Choice[]; canUpload: boolean; close: () => void }) {
  return (
    <ActionForm action={saveCollection} onDone={(r) => r.ok && close()} className="space-y-4">
      <input type="hidden" name="id" value={c?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2"><Text label="Name" name="name" defaultValue={c?.name} required maxLength={80} /><Text label="Short line" name="tagline" defaultValue={c?.tagline} maxLength={120} /></div>
      <Text label="Story" name="story" rows={5} defaultValue={c?.story} maxLength={3000} hint="Leave an empty line between paragraphs. Write only what is true for these products." />
      <Text label="Safety or legal note" name="note" rows={2} defaultValue={c?.note} maxLength={500} />
      <MediaField name="media_id" label="Main photo" initial={c?.media ?? null} canUpload={canUpload} hint="Use your own real photo. The larger, the better." />
      <ProductPicker id="c-products" label="Products, best one first" products={products} initial={c?.product_ids} />
      <div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="c-look">Look of the page</label><select id="c-look" name="look" className="field" defaultValue={c?.look ?? "black"}>{Object.entries(LOOKS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div><Text label="Position" name="sort_order" inputMode="numeric" defaultValue={c?.sort_order ?? 10} hint="1 comes first." /></div>
      <Check name="is_published" label="Show on website" defaultChecked={c?.is_published} />
    </ActionForm>
  );
}
export function CollectionsManager({ list, products, canUpload }: { list: Collection[]; products: Choice[]; canUpload: boolean }) {
  return (
    <div className="space-y-4">
      <EditButton title="Add collection" label={<><Plus className="size-4" aria-hidden="true" />Add Collection</>} className="btn btn-primary" wide>{(close) => <CollectionForm products={products} canUpload={canUpload} close={close} />}</EditButton>
      <ul className="space-y-2">{list.map((c) => <li key={c.id} className="card flex flex-wrap items-center gap-4 p-3">{c.media && <Thumb media={c.media} className="aspect-4/3 w-24" />}<div className="min-w-40 flex-1"><p className="font-medium text-white">{c.name}</p><p className="text-sm">{c.product_ids.length} products, <span className={c.is_published ? "text-in-stock" : "text-limited"}>{c.is_published ? "On the website" : "Hidden"}</span></p></div>
        <div className="flex">{c.is_published && <a href={`/collections/${c.slug}`} target="_blank" aria-label={`Open ${c.name}`} className="btn btn-quiet size-10 min-h-10 !p-0"><ExternalLink className="size-4" /></a>}<EditButton title={`Edit ${c.name}`} wide>{(close) => <CollectionForm c={c} products={products} canUpload={canUpload} close={close} />}</EditButton><ActionButton className="btn btn-quiet size-10 min-h-10 !p-0" label={`Delete ${c.name}`} confirm={`“${c.name}” will be removed from the website. Its products stay.`} action={() => deleteCollection(c.id)}><Trash2 className="size-4" /></ActionButton></div></li>)}</ul>
    </div>
  );
}
