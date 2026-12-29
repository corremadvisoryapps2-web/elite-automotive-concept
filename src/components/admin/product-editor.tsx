"use client";
import { Eye, ImagePlus, Plus, Star, Trash2, Video } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { saveProduct, type ProductInput } from "@/lib/actions/products";
import { ROAD_USE } from "@/lib/compliance";
import { slugify } from "@/lib/format";
import { MEDIA_ROLE_LABEL, STOCK_LABEL, type Media, type MediaRole } from "@/lib/types";
import { MediaPicker, Thumb } from "./media";
import { Panel } from "./parts";
import { PriceFields } from "./price-fields";
import { Check, MoveButtons, moved, useAction } from "./ui";

export type EditorProduct = Omit<ProductInput, "media" | "id"> & { id: string; media: { media: Media; role: MediaRole; is_cover: boolean }[] };
type Cat = { id: string; name: string; children: { id: string; name: string }[] };
type Brand = { id: string; name: string; models: { id: string; name: string }[] };

export function ProductEditor({ initial, categories, brands, canUpload }: { initial: EditorProduct; categories: Cat[]; brands: Brand[]; canUpload: boolean }) {
  const router = useRouter();
  const { act, pending } = useAction();
  const [p, setP] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [slugEdited, setSlugEdited] = useState(!!initial.id);
  const [picker, setPicker] = useState<"image" | "video" | null>(null);
  const [error, setError] = useState("");
  const set = <K extends keyof EditorProduct>(k: K, v: EditorProduct[K]) => { setDirty(true); setP((x) => ({ ...x, [k]: v })); };

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = (status: "draft" | "published" | "archived", preview = false) => {
    setError("");
    act(async () => {
      const r = await saveProduct({ ...p, status, media: p.media.map((m) => ({ media_id: m.media.id, role: m.role, is_cover: m.is_cover })) });
      if (!r.ok) setError(r.message);
      else {
        setDirty(false); setP((x) => ({ ...x, status, id: r.data!.id }));
        if (preview) router.push(`/admin/products/${r.data!.id}/preview`);
        else if (!p.id) router.replace(`/admin/products/${r.data!.id}`);
      }
      return r;
    });
  };

  const input = (k: "name" | "sku" | "slug" | "material" | "colour" | "finish" | "dimensions" | "country_of_origin" | "seo_title", label: string, hint?: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label className="label" htmlFor={`p-${k}`}>{label}</label><input id={`p-${k}`} className="field" value={String(p[k] ?? "")} aria-describedby={hint ? `p-${k}-h` : undefined} onChange={(e) => set(k, e.target.value)} {...extra} />{hint && <p id={`p-${k}-h`} className="hint">{hint}</p>}</div>
  );
  const area = (k: "short_description" | "description" | "package_contents" | "installation_info" | "road_use_note" | "road_use_evidence" | "intended_use" | "noise_emission_info" | "certifications" | "authenticity_info" | "warranty_info" | "shipping_info" | "seo_description", label: string, rows: number, hint?: string, max?: number) => (
    <div><label className="label" htmlFor={`p-${k}`}>{label}{max && <span className="ml-2 font-normal text-silver">{(p[k] ?? "").length}/{max}</span>}</label><textarea id={`p-${k}`} rows={rows} maxLength={max} className="field" value={p[k]} aria-describedby={hint ? `p-${k}-h` : undefined} onChange={(e) => set(k, e.target.value)} />{hint && <p id={`p-${k}-h`} className="hint">{hint}</p>}</div>
  );
  const parent = categories.find((c) => c.id === p.category_id || c.children.some((s) => s.id === p.category_id));
  const photos = p.media.filter((m) => m.media.kind === "image");
  const videos = p.media.filter((m) => m.media.kind !== "image");
  const setMedia = (nextPhotos: typeof photos, nextVideos: typeof videos) => {
    if (nextPhotos.length && !nextPhotos.some((m) => m.is_cover)) nextPhotos = nextPhotos.map((m, i) => ({ ...m, is_cover: i === 0 }));
    set("media", [...nextPhotos, ...nextVideos]);
  };
  const add = (list: Media[]) => {
    const fresh = list.filter((m) => !p.media.some((x) => x.media.id === m.id));
    setMedia([...photos, ...fresh.filter((m) => m.kind === "image").map((media) => ({ media, role: "photo" as const, is_cover: false }))], [...videos, ...fresh.filter((m) => m.kind !== "image").map((media) => ({ media, role: "demo_video" as const, is_cover: false }))]);
  };
  const row = (children: ReactNode, key: number) => <li key={key} className="rounded bg-midnight p-3">{children}</li>;

  return (
    <div className="pb-28">
      <div className="grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start">
        <div className="min-w-0 space-y-6">
          <Panel title="Basics">
            <div className="space-y-4">
              {input("name", "Product name", undefined, { required: true, maxLength: 160, onChange: (e) => { const name = e.target.value; setDirty(true); setP((x) => ({ ...x, name, slug: slugEdited ? x.slug : slugify(name) })); } })}
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="label" htmlFor="p-cat">Category</label><select id="p-cat" className="field" value={parent?.id ?? ""} onChange={(e) => set("category_id", e.target.value)}><option value="">Choose a category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div><label className="label" htmlFor="p-sub">Subcategory</label><select id="p-sub" className="field" disabled={!parent?.children.length} value={p.category_id === parent?.id ? "" : p.category_id} onChange={(e) => set("category_id", e.target.value || parent!.id)}><option value="">None</option>{parent?.children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              </div>
              {area("short_description", "Short description", 2, "Shown on product cards. Needed before publishing.", 300)}
              {area("description", "Detailed description", 9, "Formatting: start a line with ## for a heading or - for a list item. Put **two stars** around bold words.")}
            </div>
          </Panel>

          <Panel title="Photos" text="The first photo marked as cover appears on product cards. Square photos look best.">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">{photos.map((m, i) => (
              <li key={m.media.id} className={`rounded border-2 bg-midnight ${m.is_cover ? "border-electric" : "border-carbon"}`}>
                <Thumb media={m.media} className="aspect-square" />
                <div className="flex items-center justify-between"><MoveButtons index={i} count={photos.length} name={`photo ${i + 1}`} onMove={(to) => setMedia(moved(photos, i, to), videos)} />
                  <button type="button" className="btn btn-quiet size-10 min-h-10 !p-0" aria-label={`Remove photo ${i + 1}`} onClick={() => setMedia(photos.filter((x) => x !== m), videos)}><Trash2 className="size-4" /></button></div>
                <button type="button" disabled={m.is_cover} onClick={() => setMedia(photos.map((x) => ({ ...x, is_cover: x === m })), videos)} className="flex min-h-10 w-full items-center justify-center gap-1.5 border-t border-carbon text-xs font-medium text-white enabled:hover:text-electric"><Star className={`size-3.5 ${m.is_cover ? "fill-star text-star" : ""}`} aria-hidden="true" />{m.is_cover ? "Cover photo" : "Make cover"}</button>
              </li>))}</ul>
            <button type="button" className={`btn btn-outline ${photos.length ? "mt-4" : ""}`} onClick={() => setPicker("image")}><ImagePlus className="size-4" aria-hidden="true" />Add Photos</button>
          </Panel>

          <Panel title="Videos" text="Upload short clips, or paste a YouTube, Vimeo or Instagram link.">
            <ul className="space-y-3">{videos.map((m, i) => (
              <li key={m.media.id} className="flex flex-wrap items-center gap-3 rounded bg-midnight p-3"><Thumb media={m.media} className="aspect-video w-28" /><p className="min-w-32 flex-1 truncate text-sm text-white">{m.media.title || "Video"}</p>
                <select aria-label={`Type of video ${i + 1}`} className="field !w-auto" value={m.role} onChange={(e) => setMedia(photos, videos.map((x) => (x === m ? { ...x, role: e.target.value as MediaRole } : x)))}>{(["demo_video", "installation_video", "exhaust_sound"] as const).map((r) => <option key={r} value={r}>{MEDIA_ROLE_LABEL[r]}</option>)}</select>
                <MoveButtons index={i} count={videos.length} name={`video ${i + 1}`} onMove={(to) => setMedia(photos, moved(videos, i, to))} /><button type="button" className="btn btn-quiet size-10 min-h-10 !p-0" aria-label={`Remove video ${i + 1}`} onClick={() => setMedia(photos, videos.filter((x) => x !== m))}><Trash2 className="size-4" /></button></li>))}</ul>
            <button type="button" className={`btn btn-outline ${videos.length ? "mt-4" : ""}`} onClick={() => setPicker("video")}><Video className="size-4" aria-hidden="true" />Add Videos</button>
          </Panel>

          <Panel title="Details" text="Leave anything blank to hide it from the website.">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">{input("material", "Material")}{input("colour", "Colour")}{input("finish", "Finish")}{input("dimensions", "Dimensions")}</div>
              <div><p className="label">Technical specifications</p>
                <ul className="space-y-2">{p.specifications.map((s, i) => row(<div className="flex flex-wrap items-center gap-2 sm:flex-nowrap"><input aria-label={`Specification ${i + 1} name`} placeholder="Name, e.g. Outlet size" maxLength={80} className="field sm:!w-2/5" value={s.label} onChange={(e) => set("specifications", p.specifications.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} /><input aria-label={`Specification ${i + 1} value`} placeholder="Value" maxLength={500} className="field" value={s.value} onChange={(e) => set("specifications", p.specifications.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} /><MoveButtons index={i} count={p.specifications.length} name={`specification ${i + 1}`} onMove={(to) => set("specifications", moved(p.specifications, i, to))} /><button type="button" className="btn btn-quiet size-10 min-h-10 !p-0" aria-label={`Remove specification ${i + 1}`} onClick={() => set("specifications", p.specifications.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button></div>, i))}</ul>
                <button type="button" className="btn btn-outline mt-2" onClick={() => set("specifications", [...p.specifications, { label: "", value: "" }])}><Plus className="size-4" aria-hidden="true" />Add Specification</button></div>
              {area("package_contents", "Package contents", 4)}{area("installation_info", "Installation instructions", 4)}
              {area("warranty_info", "Warranty", 2)}{area("shipping_info", "Shipping information", 2, "Leave blank to use the general shipping text from Settings.")}
            </div>
          </Panel>

          <Panel title="Fitment and compliance" text="Leave anything blank to use the standard wording for this category. Only state what you can prove.">
            <div className="space-y-4">
              <div><label className="label" htmlFor="p-road">Road-use status</label><select id="p-road" className="field" value={p.road_use_status} onChange={(e) => set("road_use_status", e.target.value as EditorProduct["road_use_status"])}><option value="">Automatic, by category</option>{Object.entries(ROAD_USE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>{p.road_use_status && <p className="hint">{ROAD_USE[p.road_use_status].hint}</p>}</div>
              {p.road_use_status === "approved" && area("road_use_evidence", "Proof of road-use approval", 2, "Write the authority, document number and date. Customers see this.")}
              {area("road_use_note", "Extra road-use note", 2)}
              {area("intended_use", "Intended use", 2)}{area("noise_emission_info", "Noise and emissions", 2, "For example the test report number and result.")}
              {area("certifications", "Certifications", 2, "Only certificates you hold.")}{area("authenticity_info", "Authenticity", 2, "For branded products: what proves that it is genuine, such as a distributor invoice.")}
              {input("country_of_origin", "Country of origin", undefined, { maxLength: 100 })}
            </div>
          </Panel>

          <Panel title="Compatible cars" text={p.is_universal ? "This product is universal, so it already appears for every car. You can still list cars you have confirmed." : "Customers filter by these entries, so only add cars you have confirmed. Fits all cars? Tick “Universal fit” in the Fit box."}>
            <ul className="mt-3 space-y-2">{p.compatibility.map((c, i) => { const change = (x: Partial<typeof c>) => set("compatibility", p.compatibility.map((y, j) => (j === i ? { ...y, ...x } : y))); return row(
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_5.5rem_5.5rem_1fr_auto]">
                <select aria-label="Car brand" className="field" value={c.brand_id} onChange={(e) => change({ brand_id: e.target.value, model_id: "" })}><option value="" disabled>Choose brand</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
                <select aria-label="Car model" className="field" value={c.model_id} onChange={(e) => change({ model_id: e.target.value })}><option value="">All models</option>{brands.find((b) => b.id === c.brand_id)?.models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
                <input aria-label="From year" placeholder="From" inputMode="numeric" className="field" value={String(c.year_from ?? "")} onChange={(e) => change({ year_from: e.target.value })} /><input aria-label="To year" placeholder="To" inputMode="numeric" className="field" value={String(c.year_to ?? "")} onChange={(e) => change({ year_to: e.target.value })} />
                <input aria-label="Compatibility note" placeholder="Variant or note" maxLength={200} className="field" value={c.notes} onChange={(e) => change({ notes: e.target.value })} /><button type="button" className="btn btn-quiet !px-3" aria-label={`Remove vehicle ${i + 1}`} onClick={() => set("compatibility", p.compatibility.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button>
              </div>, i); })}</ul>
            {brands.length ? <button type="button" className="btn btn-outline mt-3" onClick={() => set("compatibility", [...p.compatibility, { brand_id: "", model_id: "", year_from: "", year_to: "", notes: "" }])}><Plus className="size-4" aria-hidden="true" />Add Vehicle</button> : <p className="mt-3 text-sm">Add car brands under <Link href="/admin/vehicles" className="text-electric underline">Cars</Link> first.</p>}
          </Panel>

          <Panel title="Search engine listing" text="Optional. If blank, the product name and short description are used."><div className="space-y-4">{input("seo_title", "SEO title", "About 60 characters works best.", { maxLength: 120 })}{area("seo_description", "SEO description", 2, "About 155 characters works best.", 320)}</div></Panel>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6">
          <Panel title="Availability"><fieldset className="space-y-1"><legend className="sr-only">Stock status</legend>{(["in_stock", "limited_stock", "out_of_stock"] as const).map((s) => <label key={s} className="flex min-h-10 items-center gap-3 text-white"><input type="radio" name="stock" className="size-5 accent-electric" checked={p.stock_status === s} onChange={() => set("stock_status", s)} />{STOCK_LABEL[s]}</label>)}</fieldset>
            <div className="mt-3 border-t border-carbon pt-3"><Check label="COD available" checked={p.cod_available} onChange={(v) => set("cod_available", v)} /><Check label="Featured on homepage" checked={p.is_featured} onChange={(v) => set("is_featured", v)} /><Check label="New arrival" checked={p.is_new_arrival} onChange={(v) => set("is_new_arrival", v)} /></div></Panel>
          <Panel title="Fit"><Check label="Universal fit" hint="Fits all cars. It appears whichever car a customer chooses." checked={p.is_universal} onChange={(v) => set("is_universal", v)} /></Panel>
          <Panel title="Price" text="Optional. Without a price, customers see “Contact Us for Pricing”."><PriceFields value={{ price: String(p.price), sale_price: String(p.sale_price), show_price: p.show_price }} onChange={(v) => { setDirty(true); setP((x) => ({ ...x, ...v })); }} />
            <Check label="Starting price" hint="Customers see “From ₹…”. Use it when the final price depends on the car." checked={p.price_is_from} onChange={(v) => { setDirty(true); setP((x) => ({ ...x, price_is_from: v })); }} />
            <label className="label mt-4" htmlFor="fitting_price">Fitting ₹ (estimate)</label><input id="fitting_price" className="field" inputMode="decimal" maxLength={11} placeholder="For example: 1500" value={String(p.fitting_price ?? "")} onChange={(e) => { const v = e.target.value.replace(/[^\d.]/g, ""); setDirty(true); setP((x) => ({ ...x, fitting_price: v })); }} /><p className="hint">Used in the Build Your Car estimate.</p>
            <label className="label mt-4" htmlFor="installation_cost">Fitting note</label><input id="installation_cost" className="field" maxLength={120} placeholder="For example: about ₹1,500 at your workshop" value={p.installation_cost} onChange={(e) => { const v = e.target.value; setDirty(true); setP((x) => ({ ...x, installation_cost: v })); }} /><p className="hint">Leave empty to say that fitting is not included.</p></Panel>
          <Panel title="Identifiers"><div className="space-y-4">{input("sku", "SKU", "Created automatically. You can change it.", { maxLength: 40 })}{input("slug", "Web address", `/products/${p.slug || "…"}`, { onChange: (e) => { setSlugEdited(true); set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-")); }, maxLength: 160 })}</div></Panel>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-carbon bg-graphite px-4 py-3 lg:left-60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-2">
          {error ? <p role="alert" className="mr-auto text-sm text-danger-text">{error}</p> : <p className="mr-auto hidden text-sm sm:block">{dirty ? "You have unsaved changes." : { draft: "Draft", published: "Published", archived: "Archived" }[p.status]}</p>}
          <button type="button" className="btn btn-quiet" disabled={pending} onClick={() => save(p.status, true)}><Eye className="size-4" aria-hidden="true" />Preview</button>
          <button type="button" className="btn btn-outline" disabled={pending} onClick={() => save("draft")}>{p.status === "published" ? "Unpublish" : "Save Draft"}</button>
          <button type="button" className="btn btn-primary" disabled={pending} onClick={() => save("published")}>{pending ? "Saving…" : p.status === "published" ? "Save Changes" : "Publish"}</button>
        </div>
      </div>
      <MediaPicker open={!!picker} onClose={() => setPicker(null)} kind={picker ?? "image"} multiple canUpload={canUpload} onPick={add} />
    </div>
  );
}
