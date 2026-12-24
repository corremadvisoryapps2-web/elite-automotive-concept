"use client";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import { deleteCategory, deleteGalleryCategory, deleteGalleryItem, deleteVehicle, reorder, saveBrand, saveCategory, saveGalleryCategory, saveGalleryItem, saveModel, toggleCategory, toggleGalleryItem } from "@/lib/actions/catalogue";
import { deleteFaq, saveFaq } from "@/lib/actions/content";
import type { Category, Media, Row } from "@/lib/types";
import { MediaField, Thumb } from "./media";
import { Empty, Panel } from "./parts";
import { ActionButton, ActionForm, Check, MoveButtons, moved, Text, useAction } from "./ui";

const ICON = "btn btn-quiet size-10 min-h-10 shrink-0 !p-0";

/** A list whose order is saved as soon as an item is moved. */
export function Sortable<T extends { id: string }>({ items, save, name, children, className }: { items: T[]; save: (ids: string[]) => Promise<{ ok: boolean; message: string }>; name: (x: T) => string; children: (x: T, move: ReactNode) => ReactNode; className?: string }) {
  const [list, setList] = useOptimistic(items);
  const [, start] = useTransition();
  const { act } = useAction();
  const move = (from: number, to: number) => { const next = moved(list, from, to); start(async () => { setList(next); await new Promise<void>((done) => act(() => save(next.map((x) => x.id)), () => done())); }); };
  return <ul className={className ?? "space-y-2"}>{list.map((x, i) => <li key={x.id}>{children(x, <MoveButtons index={i} count={list.length} name={name(x)} onMove={(to) => move(i, to)} />)}</li>)}</ul>;
}

export function EditButton({ title, label, children, className = ICON, wide }: { title: string; label?: ReactNode; children: (close: () => void) => ReactNode; className?: string; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} aria-label={label ? undefined : title} title={label ? undefined : title} onClick={() => setOpen(true)}>{label ?? <Pencil className="size-4" />}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={title} className={wide ? "max-w-2xl" : "max-w-md"}>{children(() => setOpen(false))}</Modal>
    </>
  );
}
const add = (text: string) => <><Plus className="size-4" aria-hidden="true" />{text}</>;
const Hidden = () => <span className="rounded bg-carbon px-2 py-0.5 text-xs text-limited">Hidden</span>;

// ───────── Categories ─────────
type Cat = Category & { media: Media | null; products: number };
function CategoryForm({ c, tops, parent, canUpload, close }: { c?: Cat; tops: Cat[]; parent?: string; canUpload: boolean; close: () => void }) {
  return (
    <ActionForm action={saveCategory} onDone={(r) => r.ok && close()} className="space-y-4">
      <input type="hidden" name="id" value={c?.id ?? ""} />
      <Text label="Name" name="name" defaultValue={c?.name} required maxLength={80} />
      <div><label className="label" htmlFor="c-parent">Main category</label><select id="c-parent" name="parent_id" className="field" defaultValue={c?.parent_id ?? parent ?? ""}><option value="">None (this is a main category)</option>{tops.filter((t) => t.id !== c?.id).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
      <Text label="Description" name="description" rows={3} defaultValue={c?.description} maxLength={2000} />
      <MediaField name="media_id" label="Picture" initial={c?.media ?? null} canUpload={canUpload} />
      <Text label="Button text" name="cta_label" defaultValue={c?.cta_label} maxLength={60} />
      <Check name="is_published" label="Show on website" defaultChecked={c?.is_published ?? true} />
      <details className="rounded border border-carbon p-4"><summary className="cursor-pointer font-medium text-white">Search engine settings</summary><div className="mt-4 space-y-4"><Text label="Web address" name="slug" defaultValue={c?.slug} hint="Leave blank to create it from the name. Changing it breaks old links to this page." maxLength={80} /><Text label="SEO title" name="seo_title" defaultValue={c?.seo_title} maxLength={120} /><Text label="SEO description" name="seo_description" rows={2} defaultValue={c?.seo_description} maxLength={320} /></div></details>
    </ActionForm>
  );
}
export function CategoryManager({ categories, canUpload }: { categories: Cat[]; canUpload: boolean }) {
  const tops = categories.filter((c) => !c.parent_id);
  const row = (c: Cat, move: ReactNode, sub: boolean) => (
    <div className="flex flex-wrap items-center gap-3">
      {!sub && c.media && <Thumb media={c.media} className="aspect-4/3 w-20" />}
      <div className="min-w-36 flex-1"><p className="font-medium text-white">{c.name} {!c.is_published && <Hidden />}</p><p className="text-sm">{c.products} {c.products === 1 ? "product" : "products"}</p></div>
      <div className="flex">{move}
        <EditButton title={`Edit ${c.name}`} wide>{(close) => <CategoryForm c={c} tops={tops} canUpload={canUpload} close={close} />}</EditButton>
        <ActionButton className={ICON} label={`${c.is_published ? "Hide" : "Show"} ${c.name}`} action={() => toggleCategory(c.id, !c.is_published)}>{c.is_published ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</ActionButton>
        <ActionButton className={ICON} label={`Delete ${c.name}`} confirm={`“${c.name}” will be deleted. This only works when it has no products or subcategories.`} action={() => deleteCategory(c.id)}><Trash2 className="size-4" /></ActionButton></div>
    </div>
  );
  return (
    <div className="space-y-4">
      <EditButton title="Add category" label={add("Add Category")} className="btn btn-primary" wide>{(close) => <CategoryForm tops={tops} canUpload={canUpload} close={close} />}</EditButton>
      <Sortable items={tops} name={(c) => c.name} save={(ids) => reorder("categories", ids)} className="space-y-4">{(c, move) => (
        <div className="card p-4 sm:p-5">{row(c, move, false)}
          <div className="mt-4 border-t border-carbon pt-3 sm:pl-8"><Sortable items={categories.filter((s) => s.parent_id === c.id)} name={(s) => s.name} save={(ids) => reorder("categories", ids)} className="divide-y divide-carbon *:py-2">{(s, m) => row(s, m, true)}</Sortable>
            <EditButton title={`Add subcategory to ${c.name}`} label={add("Add Subcategory")} className="btn btn-quiet mt-1" wide>{(close) => <CategoryForm tops={tops} parent={c.id} canUpload={canUpload} close={close} />}</EditButton></div></div>
      )}</Sortable>
    </div>
  );
}

// ───────── Cars ─────────
type Brand = { id: string; name: string; models: { id: string; name: string; year_from: number | null; year_to: number | null }[] };
export function VehicleManager({ brands }: { brands: Brand[] }) {
  const brandForm = (close: () => void, b?: Brand) => <ActionForm action={saveBrand} onDone={(r) => r.ok && close()} className="space-y-4"><input type="hidden" name="id" value={b?.id ?? ""} /><Text label="Brand name" name="name" defaultValue={b?.name} required maxLength={60} /></ActionForm>;
  const modelForm = (close: () => void, b: Brand, m?: Brand["models"][number]) => <ActionForm action={saveModel} onDone={(r) => r.ok && close()} className="space-y-4"><input type="hidden" name="id" value={m?.id ?? ""} /><input type="hidden" name="brand_id" value={b.id} /><Text label="Model name" name="name" defaultValue={m?.name} required maxLength={80} /><div className="grid grid-cols-2 gap-4"><Text label="First year" name="year_from" type="number" defaultValue={m?.year_from ?? ""} hint="Optional" /><Text label="Last year" name="year_to" type="number" defaultValue={m?.year_to ?? ""} hint="Blank if still sold" /></div></ActionForm>;
  return (
    <div className="space-y-4">
      <EditButton title="Add car brand" label={add("Add Brand")} className="btn btn-primary">{(close) => brandForm(close)}</EditButton>
      {brands.length === 0 && <Empty>No car brands yet. Add one to start recording which cars your products fit.</Empty>}
      <div className="grid items-start gap-4 md:grid-cols-2">{brands.map((b) => (
        <section key={b.id} className="card p-5"><div className="flex items-center justify-between gap-2"><h2 className="font-heading text-xl font-bold">{b.name}</h2><div className="flex"><EditButton title={`Edit ${b.name}`}>{(close) => brandForm(close, b)}</EditButton><ActionButton className={ICON} label={`Delete ${b.name}`} confirm={`“${b.name}” and all its models will be deleted. This only works when no product uses them.`} action={() => deleteVehicle("brand", b.id)}><Trash2 className="size-4" /></ActionButton></div></div>
          <ul className="mt-2 divide-y divide-carbon">{b.models.map((m) => <li key={m.id} className="flex items-center justify-between gap-2 py-1.5"><span className="text-white">{m.name}{m.year_from && <span className="ml-2 text-sm text-silver">{m.year_from}–{m.year_to ?? "now"}</span>}</span><span className="flex"><EditButton title={`Edit ${m.name}`}>{(close) => modelForm(close, b, m)}</EditButton><ActionButton className={ICON} label={`Delete ${m.name}`} confirm={`“${m.name}” will be deleted. This only works when no product uses it.`} action={() => deleteVehicle("model", m.id)}><Trash2 className="size-4" /></ActionButton></span></li>)}</ul>
          <EditButton title={`Add ${b.name} model`} label={add("Add Model")} className="btn btn-quiet mt-1">{(close) => modelForm(close, b)}</EditButton></section>))}</div>
    </div>
  );
}

// ───────── Gallery ─────────
type Item = Row<"gallery_items"> & { media: Media; before: Media | null };
type GCat = { id: string; name: string };
function GalleryForm({ item, categories, canUpload, close }: { item?: Item; categories: GCat[]; canUpload: boolean; close: () => void }) {
  return (
    <ActionForm action={saveGalleryItem} onDone={(r) => r.ok && close()} className="space-y-4">
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <MediaField name="media_id" label="Photo or video" kind="any" initial={item?.media ?? null} canUpload={canUpload} />
      <MediaField name="before_media_id" label="“Before” photo (optional)" initial={item?.before ?? null} canUpload={canUpload} hint="Add this to show a before and after pair. The photo above is then the “after” photo." />
      <Text label="Title" name="title" defaultValue={item?.title} maxLength={160} /><Text label="Description" name="description" rows={2} defaultValue={item?.description} maxLength={1000} />
      <div><label className="label" htmlFor="g-cat">Gallery category</label><select id="g-cat" name="category_id" className="field" defaultValue={item?.category_id ?? ""}><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      <Check name="is_published" label="Show on website" defaultChecked={item?.is_published ?? true} />
    </ActionForm>
  );
}
export function GalleryManager({ items, categories, canUpload }: { items: Item[]; categories: GCat[]; canUpload: boolean }) {
  const catForm = (close: () => void, c?: GCat) => <ActionForm action={saveGalleryCategory} onDone={(r) => r.ok && close()} className="space-y-4"><input type="hidden" name="id" value={c?.id ?? ""} /><Text label="Name" name="name" defaultValue={c?.name} required maxLength={80} /></ActionForm>;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-4">
        <EditButton title="Add to gallery" label={add("Add to Gallery")} className="btn btn-primary" wide>{(close) => <GalleryForm categories={categories} canUpload={canUpload} close={close} />}</EditButton>
        {items.length === 0 ? <Empty>The gallery is empty. Add your first photo or video.</Empty> : (
          <Sortable items={items} name={(i) => i.title || "item"} save={(ids) => reorder("gallery_items", ids)}>{(i, move) => (
            <div className="card flex flex-wrap items-center gap-3 p-3"><Thumb media={i.media} className="aspect-4/3 w-24" /><div className="min-w-32 flex-1"><p className="font-medium text-white">{i.title || "Untitled"} {!i.is_published && <Hidden />}</p><p className="text-sm">{categories.find((c) => c.id === i.category_id)?.name ?? "No category"}{i.before && ", before and after"}</p></div>
              <div className="flex">{move}<EditButton title={`Edit ${i.title || "item"}`} wide>{(close) => <GalleryForm item={i} categories={categories} canUpload={canUpload} close={close} />}</EditButton>
                <ActionButton className={ICON} label={`${i.is_published ? "Hide" : "Show"} ${i.title || "item"}`} action={() => toggleGalleryItem(i.id, !i.is_published)}>{i.is_published ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</ActionButton>
                <ActionButton className={ICON} label={`Remove ${i.title || "item"}`} confirm="This item will be removed from the gallery. The file stays in your media library." confirmLabel="Remove" action={() => deleteGalleryItem(i.id)}><Trash2 className="size-4" /></ActionButton></div></div>)}</Sortable>)}
      </div>
      <Panel title="Gallery categories">
        <Sortable items={categories} name={(c) => c.name} save={(ids) => reorder("gallery_categories", ids)} className="divide-y divide-carbon">{(c, move) => <div className="flex flex-wrap items-center justify-between py-1"><span className="text-white">{c.name}</span><span className="flex">{move}<EditButton title={`Rename ${c.name}`}>{(close) => catForm(close, c)}</EditButton><ActionButton className={ICON} label={`Delete ${c.name}`} confirm={`“${c.name}” will be deleted. Its photos and videos stay in the gallery.`} action={() => deleteGalleryCategory(c.id)}><Trash2 className="size-4" /></ActionButton></span></div>}</Sortable>
        <EditButton title="Add gallery category" label={add("Add Category")} className="btn btn-quiet mt-2">{(close) => catForm(close)}</EditButton>
      </Panel>
    </div>
  );
}

// ───────── FAQs ─────────
export function FaqManager({ faqs }: { faqs: Row<"faqs">[] }) {
  const form = (close: () => void, f?: Row<"faqs">) => <ActionForm action={saveFaq} onDone={(r) => r.ok && close()} className="space-y-4"><input type="hidden" name="id" value={f?.id ?? ""} /><Text label="Question" name="question" defaultValue={f?.question} required maxLength={300} /><Text label="Answer" name="answer" rows={5} defaultValue={f?.answer} required maxLength={3000} /><Check name="is_published" label="Show on website" defaultChecked={f?.is_published ?? true} /></ActionForm>;
  return (
    <>
      <Sortable items={faqs} name={(f) => f.question} save={(ids) => reorder("faqs", ids)} className="divide-y divide-carbon">{(f, move) => <div className="flex flex-wrap items-center gap-2 py-2"><p className="min-w-40 flex-1 text-white">{f.question} {!f.is_published && <Hidden />}</p><span className="flex">{move}<EditButton title="Edit question" wide>{(close) => form(close, f)}</EditButton><ActionButton className={ICON} label={`Delete: ${f.question}`} confirm="This question will be permanently deleted." action={() => deleteFaq(f.id)}><Trash2 className="size-4" /></ActionButton></span></div>}</Sortable>
      <EditButton title="Add question" label={add("Add Question")} className="btn btn-outline mt-4" wide>{(close) => form(close)}</EditButton>
    </>
  );
}
