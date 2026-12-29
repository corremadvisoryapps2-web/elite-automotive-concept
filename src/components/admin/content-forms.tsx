"use client";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { savePolicy, saveSection, saveSettings } from "@/lib/actions/content";
import { reorderFeatured } from "@/lib/actions/products";
import { ICONS } from "@/components/ui/icons";
import type { Media, Row, Section, SectionItem, Settings } from "@/lib/types";
import { MediaField } from "./media";
import { Sortable } from "./lists";
import { Panel } from "./parts";
import { SpotlightField, type SpotlightChoice } from "./spotlight-field";
import { ActionForm, Check, MoveButtons, moved, Text } from "./ui";

const ICON_LABEL: Record<string, string> = { package: "Parcel", truck: "Delivery truck", banknote: "Money", shield: "Shield", globe: "Globe", headset: "Support", info: "Information", star: "Star", wrench: "Spanner", car: "Car", sparkles: "Sparkle" };
type Editable = { heading?: boolean; body?: boolean; items?: "short" | "long"; cta?: boolean; cta2?: boolean; media?: boolean; compare?: boolean; spotlight?: boolean };

export function SectionForm({ section: s, fields: f, canUpload, open, before, choices }: { section: Section; fields: Editable; canUpload: boolean; open?: boolean; before?: Media | null; choices?: SpotlightChoice[] }) {
  const [items, setItems] = useState<SectionItem[]>(s.items);
  const id = `${s.page}-${s.key}`;
  const patch = (i: number, x: Partial<SectionItem>) => setItems(items.map((y, j) => (j === i ? { ...y, ...x } : y)));
  return (
    <details className="card group" open={open}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-heading text-lg font-bold text-white"><span>{s.label} {!s.is_visible && <span className="ml-2 rounded bg-carbon px-2 py-0.5 font-sans text-xs font-normal text-limited">Hidden</span>}</span><ChevronDown className="size-5 text-electric transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
      <ActionForm action={saveSection} className="space-y-4 border-t border-carbon p-5">
        <input type="hidden" name="page" value={s.page} /><input type="hidden" name="key" value={s.key} />
        {f.heading === false ? <input type="hidden" name="heading" value={s.heading} /> : <Text id={id} label="Heading" name="heading" rows={s.key.startsWith("hero") ? 2 : undefined} defaultValue={s.heading} maxLength={200} />}
        {f.body === false ? <input type="hidden" name="body" value={s.body} /> : <Text id={id} label="Text" name="body" rows={s.key === "announcement" ? 2 : 5} defaultValue={s.body} maxLength={5000} />}
        {f.cta && <div className="grid gap-4 sm:grid-cols-2"><Text id={id} label="Button text" name="cta_label" defaultValue={s.cta_label} maxLength={60} /><Text id={id} label="Button link" name="cta_href" defaultValue={s.cta_href} hint="A page such as /products, or a full https:// address." /></div>}
        {f.cta2 && <div className="grid gap-4 sm:grid-cols-2"><Text id={id} label="Second button text" name="cta2_label" defaultValue={s.cta2_label} maxLength={60} /><Text id={id} label="Second button link" name="cta2_href" defaultValue={s.cta2_href} /></div>}
        {f.media && <MediaField name="media_id" label="Picture or video" kind={s.key === "hero" ? "any" : s.key === "reviews" ? "video" : "image"} initial={s.media} canUpload={canUpload} hint={s.key === "hero" ? "Leave empty to use the built-in artwork. A wide, dark picture works best. Uploaded videos play silently." : s.key === "reviews" ? "A video of your real reviews. Plays without sound when a visitor presses play." : undefined} />}
        {f.compare && <><p className="hint">Appears on the homepage only when both photos are added. Use two real photos of the same car, taken from the same place.</p><div className="grid gap-4 sm:grid-cols-2"><MediaField name="before_media_id" label="Before" initial={before ?? null} canUpload={canUpload} /><MediaField name="media_id" label="After" initial={s.media} canUpload={canUpload} /></div></>}
        {f.spotlight && <SpotlightField initial={s.items} choices={choices ?? []} />}
        {f.items && (
          <div><p className="label">Items</p><input type="hidden" name="items" value={JSON.stringify(items)} />
            <ul className="space-y-2">{items.map((x, i) => (
              <li key={i} className="rounded bg-midnight p-3"><div className="flex flex-wrap items-center gap-2 sm:flex-nowrap"><select aria-label={`Icon of item ${i + 1}`} className="field !w-auto" value={x.icon ?? "sparkles"} onChange={(e) => patch(i, { icon: e.target.value })}>{Object.keys(ICONS).map((k) => <option key={k} value={k}>{ICON_LABEL[k] ?? k}</option>)}</select><input aria-label={`Title of item ${i + 1}`} className="field min-w-40 flex-1" maxLength={120} value={x.title} onChange={(e) => patch(i, { title: e.target.value })} /><MoveButtons index={i} count={items.length} name={`item ${i + 1}`} onMove={(to) => setItems(moved(items, i, to))} /><button type="button" className="btn btn-quiet size-10 min-h-10 !p-0" aria-label={`Remove item ${i + 1}`} onClick={() => setItems(items.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button></div>
                {f.items === "long" && <textarea aria-label={`Text of item ${i + 1}`} rows={2} maxLength={500} className="field mt-2" value={x.text ?? ""} onChange={(e) => patch(i, { text: e.target.value })} />}</li>))}</ul>
            {items.length < 12 && <button type="button" className="btn btn-outline mt-2" onClick={() => setItems([...items, { icon: "sparkles", title: "" }])}><Plus className="size-4" aria-hidden="true" />Add Item</button>}</div>
        )}
        <Check name="is_visible" label="Show this section" defaultChecked={s.is_visible} />
      </ActionForm>
    </details>
  );
}

export function FeaturedOrder({ products }: { products: { id: string; name: string; status: string }[] }) {
  return <Sortable items={products} name={(p) => p.name} save={reorderFeatured} className="divide-y divide-carbon">{(p, move) => <div className="flex items-center justify-between gap-3 py-1"><span className="text-white">{p.name}{p.status !== "published" && <span className="ml-2 text-xs text-limited">Not published</span>}</span>{move}</div>}</Sortable>;
}

export function PolicyForm({ policy: p }: { policy: Row<"policy_pages"> }) {
  const [body, setBody] = useState(p.body);
  const left = body.match(/\[OWNER TO CONFIRM/gi)?.length ?? 0;
  return (
    <details className="card group"><summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-5 py-2 font-heading text-lg font-bold text-white">{p.title}<span className={`font-sans text-sm font-normal ${p.is_published ? "text-in-stock" : "text-limited"}`}>{p.is_published ? "Published" : left ? `Not public: ${left} ${left === 1 ? "point" : "points"} to confirm` : "Not public"}</span></summary>
      <ActionForm action={savePolicy} className="space-y-4 border-t border-carbon p-5"><input type="hidden" name="slug" value={p.slug} />
        <Text id={p.slug} label="Title" name="title" defaultValue={p.title} required maxLength={120} />
        <Text id={p.slug} label="Policy text" name="body" rows={18} value={body} onChange={(e) => setBody(e.target.value)} hint="Start a line with ## for a heading or - for a list item. Replace every [OWNER TO CONFIRM: …] note with your own terms." />
        {left > 0 && <p className="text-sm text-limited">{left} {left === 1 ? "point still needs" : "points still need"} your answer before this page can be published.</p>}
        <Check name="is_published" label="Published" hint="Tick this only when you have read and approved the whole policy." defaultChecked={p.is_published} />
      </ActionForm></details>
  );
}

export function SettingsForm({ settings: s, canUpload }: { settings: Settings; canUpload: boolean }) {
  const [links, setLinks] = useState((s.social_links ?? []) as { label: string; url: string }[]);
  return (
    <ActionForm action={saveSettings} submit="Save Settings" className="space-y-6">
      <Panel title="Contact details" text="Each contact option appears on the website only after you fill it in."><div className="grid gap-4 sm:grid-cols-2">
        <Text label="WhatsApp number" name="whatsapp_number" type="tel" defaultValue={s.whatsapp_number && `+${s.whatsapp_number}`} hint="With country code. Ten-digit numbers are treated as Indian (+91)." /><Text label="Calling number" name="phone_number" type="tel" defaultValue={s.phone_number} />
        <Text label="Instagram username" name="instagram_username" defaultValue={s.instagram_username} hint="Without the @. You can also paste your profile link." /><Text label="Business email" name="email" type="email" defaultValue={s.email} />
        <Text label="Business address" name="address" rows={3} defaultValue={s.address} maxLength={500} /><Text label="Business hours" name="business_hours" rows={3} defaultValue={s.business_hours} maxLength={500} /></div></Panel>
      <Panel title="Legal details" text="Each one appears on the website only after you fill it in."><div className="grid gap-4 sm:grid-cols-2"><Text label="Grievance contact" name="grievance_contact" rows={3} defaultValue={s.grievance_contact} maxLength={500} hint="Name, phone and email of the person who handles complaints. Shown on the Contact page." /><Text label="Importer" name="importer_details" rows={3} defaultValue={s.importer_details} maxLength={500} hint="Name and address of the importer. Shown on every product page." /></div></Panel>
      <Panel title="Company"><div className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><Text label="Company name" name="company_name" defaultValue={s.company_name} required maxLength={120} /><Text label="Tagline" name="tagline" defaultValue={s.tagline} maxLength={160} /></div><MediaField name="logo_media_id" label="Logo" initial={s.logo} canUpload={canUpload} trim hint="Leave empty to use the logo you supplied. Black space around a new logo is trimmed automatically." /><Text label="Footer text" name="footer_description" rows={3} defaultValue={s.footer_description} maxLength={600} />
        <div><p className="label">Other social media</p><input type="hidden" name="social_links" value={JSON.stringify(links)} />{links.map((l, i) => <div key={i} className="mb-2 flex gap-2"><input aria-label={`Name of social link ${i + 1}`} placeholder="YouTube" className="field !w-32 sm:!w-48" value={l.label} onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} /><input aria-label={`Address of social link ${i + 1}`} placeholder="https://" className="field" value={l.url} onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} /><button type="button" className="btn btn-quiet size-11 shrink-0 !p-0" aria-label={`Remove social link ${i + 1}`} onClick={() => setLinks(links.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button></div>)}{links.length < 8 && <button type="button" className="btn btn-outline" onClick={() => setLinks([...links, { label: "", url: "https://" }])}><Plus className="size-4" aria-hidden="true" />Add Link</button>}</div></div></Panel>
      <Panel title="Shipping and COD" text="Shown on product pages. Leave blank to show nothing beyond the standard wording."><div className="space-y-4"><Text label="Shipping information" name="shipping_info" rows={3} defaultValue={s.shipping_info} maxLength={2000} /><Text label="COD conditions" name="cod_conditions" rows={3} defaultValue={s.cod_conditions} maxLength={2000} /></div></Panel>
      <Panel title="Google" text="Optional. The setup guide explains where to find both codes."><div className="grid gap-4 sm:grid-cols-2"><Text label="Google Analytics ID" name="ga4_id" defaultValue={s.ga4_id} placeholder="G-XXXXXXXXXX" hint="Visitors are asked for consent before it loads." /><Text label="Search Console verification code" name="google_site_verification" defaultValue={s.google_site_verification} /></div></Panel>
    </ActionForm>
  );
}
