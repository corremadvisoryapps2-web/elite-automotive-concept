"use client";
import { Archive, Eye, EyeOff, Check, IndianRupee, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { deleteProduct, setPrice, setProductFlag, setProductStatus, setStock, type PriceInput } from "@/lib/actions/products";
import { STOCK_LABEL, type Media, type ProductStatus, type StockStatus } from "@/lib/types";
import { Modal } from "@/components/ui/modal";
import { formatPrice, percentOff } from "@/lib/format";
import { Thumb } from "./media";
import { PriceFields } from "./price-fields";
import { ActionButton, useAction, useToast } from "./ui";
import { useRouter } from "next/navigation";

export type AdminProduct = { id: string; name: string; sku: string; status: ProductStatus; stock_status: StockStatus; is_featured: boolean; is_new_arrival: boolean; is_universal: boolean; price: number | null; sale_price: number | null; show_price: boolean; category: string; cover: Media | null; views: number; clicks: number };
const tag = (on: boolean) => `inline-flex min-h-9 items-center gap-1 rounded px-2.5 text-sm font-medium ${on ? "bg-metallic text-white" : "bg-carbon text-silver hover:text-white"}`;
const COLOUR: Record<StockStatus, string> = { in_stock: "border-in-stock", limited_stock: "border-limited", out_of_stock: "border-out-stock" };

/** Opens a small window to change only the price. */
function PriceButton({ product: p }: { product: AdminProduct }) {
  const { act, pending } = useAction();
  const [edit, setEdit] = useState<PriceInput | null>(null), [error, setError] = useState("");
  const save = (v: PriceInput) => { setError(""); act(() => setPrice(p.id, v), (r) => { if (r.ok) setEdit(null); else setError(r.message); }); };
  const off = p.price && p.sale_price ? percentOff(p.price, p.sale_price) : 0;
  return (
    <>
      <button type="button" aria-label={`${p.price === null ? "Add" : "Change"} price: ${p.name}`} onClick={() => { setError(""); setEdit({ price: p.price ?? "", sale_price: p.sale_price ?? "", show_price: p.show_price }); }} className="inline-flex min-h-9 items-center gap-1.5 rounded border border-edge px-2.5 text-sm font-medium text-white hover:border-electric hover:text-electric">
        {p.price === null ? <><IndianRupee className="size-3.5" aria-hidden="true" />Add price</> : <>{formatPrice(p.sale_price ?? p.price)}{p.sale_price !== null && <s className="font-normal text-silver">{formatPrice(p.price)}</s>}{off > 0 && <span>{off}% off</span>}{!p.show_price && <span className="font-normal text-limited">hidden</span>}</>}
      </button>
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Price">
        {edit && (
          <form onSubmit={(e) => { e.preventDefault(); save(edit); }}>
            <p className="mb-5">{p.name}</p>
            <PriceFields value={{ price: String(edit.price), sale_price: String(edit.sale_price), show_price: edit.show_price }} onChange={setEdit} />
            {error && <p role="alert" className="mt-4 text-sm text-danger-text">{error}</p>}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              {p.price !== null && <button type="button" disabled={pending} className="btn btn-quiet mr-auto" onClick={() => save({ price: "", sale_price: "", show_price: false })}>Remove Price</button>}
              <button disabled={pending} className="btn btn-primary">{pending ? "Saving…" : "Save Price"}</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}

export function ProductRow({ product: p, canEdit }: { product: AdminProduct; canEdit: boolean }) {
  const toast = useToast();
  const router = useRouter();
  const [, start] = useTransition();
  const [stock, setStockNow] = useOptimistic(p.stock_status);
  const flag = (name: "is_featured" | "is_new_arrival", label: string) => (
    <ActionButton action={() => setProductFlag(p.id, name, !p[name])} label={`${p[name] ? "Remove from" : "Add to"} ${label}: ${p.name}`} className={tag(p[name])}>{p[name] && <Check className="size-4" aria-hidden="true" />}{label}</ActionButton>
  );
  return (
    <li className="card grid grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-3 p-3 lg:grid-cols-[4rem_1fr_10rem_auto]">
      {p.cover ? <Thumb media={p.cover} className="size-16" /> : <span className="grid size-16 place-items-center rounded bg-carbon text-center text-xs">No photo</span>}
      <div className="min-w-0">
        {canEdit ? <Link href={`/admin/products/${p.id}`} className="font-medium text-white hover:text-electric">{p.name}</Link> : <p className="font-medium text-white">{p.name}</p>}
        <p className="text-sm">{p.sku}, {p.category || "no category"}</p>
        <p className="text-sm"><span className={p.status === "published" ? "text-in-stock" : "text-limited"}>{{ draft: "Draft", published: "Published", archived: "Archived" }[p.status]}</span>, {p.views} views, {p.clicks} contact clicks</p>
      </div>
      <select aria-label={`Stock status of ${p.name}`} value={stock} className={`field col-span-2 border-l-4 text-sm lg:col-span-1 ${COLOUR[stock]}`}
        onChange={(e) => { const v = e.target.value as StockStatus; start(async () => { setStockNow(v); const r = await setStock(p.id, v).catch(() => ({ ok: false, message: "No connection. The stock was not changed." })); toast(r); if (r.ok) router.refresh(); }); }}>
        {Object.entries(STOCK_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      {canEdit && (
        <div className="col-span-2 flex justify-end lg:col-span-1">
          <Link href={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`} title="Edit" className="btn btn-quiet size-11 !p-0"><Pencil className="size-4" /></Link>
          {p.status === "published" ? <ActionButton action={() => setProductStatus(p.id, "draft")} label={`Unpublish ${p.name}`} className="btn btn-quiet size-11 !p-0"><EyeOff className="size-4" /></ActionButton> : <ActionButton action={() => setProductStatus(p.id, "published")} label={`Publish ${p.name}`} className="btn btn-quiet size-11 !p-0"><Eye className="size-4" /></ActionButton>}
          {p.status !== "archived" && <ActionButton action={() => setProductStatus(p.id, "archived")} label={`Archive ${p.name}`} confirm={`“${p.name}” will be hidden from the website. You can publish it again later.`} confirmLabel="Archive" className="btn btn-quiet size-11 !p-0"><Archive className="size-4" /></ActionButton>}
          <ActionButton action={() => deleteProduct(p.id)} label={`Delete ${p.name}`} confirm={`“${p.name}” and its reviews will be permanently deleted. This cannot be undone. To hide it for now, use Archive.`} className="btn btn-quiet size-11 !p-0"><Trash2 className="size-4" /></ActionButton>
        </div>
      )}
      {canEdit && (
        <div className="col-span-2 flex flex-wrap items-center gap-2 lg:col-span-3 lg:col-start-2">
          <PriceButton product={p} />
          <ActionButton action={() => setProductFlag(p.id, "is_universal", !p.is_universal)} label={`${p.is_universal ? "Turn off" : "Turn on"} universal fit: ${p.name}`} className={tag(p.is_universal)}>{p.is_universal && <Check className="size-4" aria-hidden="true" />}Universal Fit</ActionButton>
          {flag("is_featured", "Featured")}{flag("is_new_arrival", "New Arrival")}
        </div>
      )}
    </li>
  );
}
