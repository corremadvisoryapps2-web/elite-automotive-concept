import { Check, ChevronDown, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { compliance, hasValve } from "@/lib/compliance";
import { carsOf } from "@/lib/structured";
import { RichText } from "@/components/ui/rich-text";
import { Stars } from "@/components/ui/stars";
import type { ProductDetail } from "@/lib/data";
import { formatPrice, formatYears } from "@/lib/format";
import { rulesOf } from "@/lib/data";
import { MEDIA_ROLE_LABEL, type PublicReview, type Settings } from "@/lib/types";
import { ComplianceBadges, ComplianceNotice, ComplianceTable } from "./compliance";
import { ContactButton } from "./contact";
import { DiscountTag, Price, StockBadge } from "./product-card";
import { FitChecker } from "./fit-checker";
import { ProductPhotos } from "./product-photos";
import { SaveButton } from "./save-button";
import { ReviewForm } from "./review-form";
import { ReviewItem } from "./review-list";
import { VideoPlayer } from "./video";

/** Folds away, so a long page stays easy to scan. The parts buyers check first start open. */
const Block = ({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) => (
  <details open={open} className="group border-t border-carbon">
    <summary className="flex min-h-18 list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden"><h2 className="font-heading text-2xl font-bold uppercase group-hover:text-electric sm:text-3xl">{title}</h2><ChevronDown className="size-6 shrink-0 text-electric transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
    <div className="pb-8">{children}</div>
  </details>
);

/** Shared by the public product page and the admin preview. Anything left empty in the admin panel is not shown. */
export function ProductDetailView({ product: p, categoryName, category = "", settings, reviews, preview }: { product: ProductDetail; categoryName: string; /** Address of the category, which decides the standard compliance wording. */ category?: string; settings: Pick<Settings, "shipping_info" | "cod_conditions" | "importer_details">; reviews: { reviews: PublicReview[]; counts: number[] }; preview?: boolean }) {
  const photos = p.product_media.filter((m) => m.role === "photo" && m.media?.kind === "image").map((m) => m.media);
  const videos = p.product_media.filter((m) => m.media && m.media.kind !== "image");
  const out = p.stock_status === "out_of_stock";
  const sale = p.display_sale_price === null ? null : Number(p.display_sale_price);
  const facts = compliance(p, category, carsOf(p));
  const row = (label: string) => facts.rows.find((r) => r.label === label)?.text ?? "";
  const contact = { id: p.id, name: p.name, slug: p.slug, outOfStock: out, notice: facts.notice };
  const cta = out ? "Enquire About Restock" : "Contact Us";
  const details = ([["Material", p.material], ["Colour", p.colour], ["Finish", p.finish], ["Dimensions", p.dimensions],
    ["Fitting cost", [p.fitting_price !== null && `About ${formatPrice(Number(p.fitting_price))}, an estimate.`, p.installation_cost].filter(Boolean).join(" ") || "Not included. Your workshop charges separately."], ["Delivery", "Usually 7 to 15 days after your order is confirmed. Shipping depends on size and location."], ["Warranty", p.warranty_info.split(/\n|(?<=\.)\s/)[0] || "Defective or wrong products are exchanged."], ["Category", categoryName], ["SKU", p.sku]] as const).filter(([, v]) => v);
  const total = reviews.counts.reduce((a, b) => a + b, 0);
  const shipping = p.shipping_info || settings.shipping_info;
  return (
    <div className="wrap pt-6 pb-28 lg:pb-20">
      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start"><ProductPhotos photos={photos} name={p.name} /></div>
        <div className="min-w-0">
          {p.is_new_arrival && <div className="mb-3 flex gap-2 text-xs font-semibold"><span className="rounded-sm bg-electric px-2 py-1 text-midnight">New Arrival</span></div>}
          <h1 className="font-heading text-4xl leading-none font-bold sm:text-5xl">{p.name}</h1>
          {total > 0 && <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm hover:text-electric"><Stars rating={Number(p.rating_avg)} />{Number(p.rating_avg).toFixed(1)} from {total} {total === 1 ? "review" : "reviews"}</a>}
          <p className="mt-4 text-lg leading-relaxed">{p.short_description}</p>
          <div className="my-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-y border-carbon py-4">
            {p.display_price !== null ? <p className="flex flex-wrap items-center gap-x-3 gap-y-2"><Price large price={Number(p.display_price)} sale={sale} from={p.price_is_from} /><DiscountTag price={Number(p.display_price)} sale={sale} /></p> : <p className="font-heading text-2xl font-bold text-white">Contact Us for Pricing</p>}
            <StockBadge status={p.stock_status} className="text-base" />
          </div>
          <ComplianceBadges facts={facts} />
          {!preview && <FitChecker universal={p.is_universal} rules={rulesOf(p.product_compatibility)} id={p.id} />}
          <ContactButton product={contact} className="btn btn-primary min-h-14 w-full text-lg">{cta}</ContactButton>
          {!preview && <SaveButton id={p.id} name={p.name} label className="btn btn-outline mt-3 min-h-12 w-full" />}
          {p.price_is_from && p.display_price !== null && <p className="mt-3 text-sm leading-relaxed">This is a starting price. The final price depends on your car. Our team confirms it before you order.</p>}
          <ComplianceNotice facts={facts} />
          <ul className="mt-6 space-y-2">
            <li className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-electric" aria-hidden="true" />{p.is_universal ? "Universal fit. Confirm compatibility with our team before ordering." : p.product_compatibility.length ? "Vehicle-specific. Check the compatible cars below." : "Share your car's details with our team to confirm the fit before ordering."}</li>
            {p.cod_available && <li className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-electric" aria-hidden="true" /><span>Partial COD available for retail customers.{settings.cod_conditions && <span className="block text-sm whitespace-pre-line">{settings.cod_conditions}</span>}</span></li>}
          </ul>
          <dl className="mt-6 divide-y divide-carbon border-t border-carbon">
            {details.map(([k, v]) => <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 py-2.5"><dt className="text-sm leading-6">{k}</dt><dd className="break-words whitespace-pre-line text-white">{v}</dd></div>)}
          </dl>
        </div>
      </div>

      <div className="mt-12 max-w-4xl">
        {p.description && <Block title="Description" open><RichText text={p.description} /></Block>}
        {p.product_specifications.length > 0 && (
          <Block title="Technical specifications" open><dl className="divide-y divide-carbon">{p.product_specifications.map((s) => <div key={s.id} className="grid gap-1 py-3 sm:grid-cols-[16rem_1fr] sm:gap-4"><dt>{s.label}</dt><dd className="break-words text-white">{s.value}</dd></div>)}</dl></Block>
        )}
        {p.product_compatibility.length > 0 && (
          <Block title="Compatible cars" open>
            <table className="w-full text-left align-top">
              <thead><tr className="border-b border-carbon text-sm"><th className="py-2 pr-4 font-medium">Brand</th><th className="py-2 pr-4 font-medium">Model</th><th className="py-2 pr-4 font-medium">Years</th>{p.product_compatibility.some((c) => c.notes) && <th className="py-2 font-medium">Notes</th>}</tr></thead>
              <tbody className="divide-y divide-carbon text-white">{p.product_compatibility.map((c) => (
                <tr key={c.id}><td className="py-3 pr-4">{c.car_brands.name}</td><td className="py-3 pr-4">{c.car_models?.name ?? "All models"}</td>
                  <td className="py-3 pr-4">{formatYears(c.year_from ?? c.car_models?.year_from ?? null, c.year_to ?? c.car_models?.year_to ?? null) || "Confirm with our team"}</td>{p.product_compatibility.some((x) => x.notes) && <td className="py-3">{c.notes}</td>}</tr>))}</tbody>
            </table>
            <p className="mt-4 text-sm">Variants can differ. Share your car&apos;s brand, model, variant and year with our team to confirm the fit.</p>
          </Block>
        )}
        {videos.length > 0 && (
          <Block title="Videos" open><div className="grid gap-6 sm:grid-cols-2">{videos.map(({ role, media }) => <figure key={media.id}><VideoPlayer media={media} title={media.title || `${p.name}: ${MEDIA_ROLE_LABEL[role]}`} /><figcaption className="mt-2 text-sm">{MEDIA_ROLE_LABEL[role]}{media.title && `: ${media.title}`}</figcaption></figure>)}</div>{(hasValve(category) || videos.some((v) => v.role === "exhaust_sound")) && <p className="mt-4 text-sm leading-relaxed">Recordings show the character of the sound. They are not a noise test, and your car will sound different.</p>}</Block>
        )}
        {p.package_contents && <Block title="In the box"><RichText text={p.package_contents} /></Block>}
        <Block title="Installation"><RichText text={row("Installation")} />{videos.some((v) => v.role === "installation_video") && <p className="mt-4">There is an installation video for this product above, under Videos.</p>}<p className="mt-4 text-sm">See the <Link href="/installation-and-usage-policy" className="text-electric underline underline-offset-4">Installation and Usage</Link> page.</p></Block>
        <Block title="Warranty"><RichText text={row("Warranty")} /><p className="mt-4 text-sm">What is covered, for how long and what is not: <Link href="/warranty-policy" className="text-electric underline underline-offset-4">Warranty Policy</Link>.</p></Block>
        <div id="compliance" className="scroll-mt-24"><Block title="Fitment & Compliance" open={facts.sensitive}><ComplianceTable facts={{ ...facts, rows: facts.rows.filter((r) => r.label !== "Installation" && r.label !== "Warranty") }} importer={settings.importer_details} /></Block></div>
        {shipping && <Block title="Shipping"><RichText text={shipping} /></Block>}
      </div>

      {!preview && (
        <section id="reviews" aria-labelledby="reviews-heading" className="border-t border-carbon pt-8">
          <h2 id="reviews-heading" className="font-heading text-3xl font-bold">Customer reviews</h2>
          <div className="mt-6 grid gap-10 lg:grid-cols-[20rem_1fr]">
            <div>
              {total > 0 ? (
                <>
                  <p className="flex items-center gap-3"><span className="font-heading text-5xl font-bold text-white">{Number(p.rating_avg).toFixed(1)}</span><span><Stars rating={Number(p.rating_avg)} className="size-5" /><span className="block text-sm">{total} {total === 1 ? "review" : "reviews"}</span></span></p>
                  <ul className="mt-5 space-y-2">{[5, 4, 3, 2, 1].map((n) => { const c = reviews.counts[n - 1]; return (
                    <li key={n} className="flex items-center gap-3 text-sm"><span className="flex w-8 items-center gap-1">{n}<Star className="size-3.5 fill-star text-star" aria-label="stars" /></span><span className="h-2 flex-1 overflow-hidden rounded-full bg-carbon"><span className="block h-full bg-star" style={{ width: `${(c / total) * 100}%` }} /></span><span className="w-6 text-right">{c}</span></li>); })}</ul>
                </>
              ) : <p>No reviews yet. Bought this product? Be the first to share your experience.</p>}
            </div>
            <div className="space-y-6">
              <ReviewForm productId={p.id} productName={p.name} />
              {reviews.reviews.map((r) => <ReviewItem key={r.id} review={r} />)}
            </div>
          </div>
        </section>
      )}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-carbon bg-midnight p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"><ContactButton product={contact} className="btn btn-primary min-h-12 w-full text-base">{cta}</ContactButton></div>
    </div>
  );
}
