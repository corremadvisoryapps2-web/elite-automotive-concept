"use client";
import { Archive, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { deleteProduct, setProductFlag, setProductStatus, setStock } from "@/lib/actions/products";
import { STOCK_LABEL, type Media, type ProductStatus, type StockStatus } from "@/lib/types";
import { Thumb } from "./media";
import { ActionButton, useToast } from "./ui";
import { useRouter } from "next/navigation";

export type AdminProduct = { id: string; name: string; sku: string; status: ProductStatus; stock_status: StockStatus; is_featured: boolean; is_new_arrival: boolean; category: string; cover: Media | null; views: number; clicks: number };
const COLOUR: Record<StockStatus, string> = { in_stock: "border-in-stock", limited_stock: "border-limited", out_of_stock: "border-out-stock" };

export function ProductRow({ product: p, canEdit }: { product: AdminProduct; canEdit: boolean }) {
  const toast = useToast();
  const router = useRouter();
  const [, start] = useTransition();
  const [stock, setStockNow] = useOptimistic(p.stock_status);
  const flag = (name: "is_featured" | "is_new_arrival", label: string) => (
    <ActionButton action={() => setProductFlag(p.id, name, !p[name])} label={`${p[name] ? "Remove from" : "Add to"} ${label}: ${p.name}`} className={`rounded px-2 py-1.5 text-xs font-medium ${p[name] ? "bg-metallic text-white" : "bg-carbon text-silver hover:text-white"}`}>{label}</ActionButton>
  );
  return (
    <li className="card grid grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-3 p-3 lg:grid-cols-[4rem_1fr_10rem_11rem_auto]">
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
      {canEdit && <div className="col-span-2 flex gap-2 lg:col-span-1">{flag("is_featured", "Featured")}{flag("is_new_arrival", "New Arrival")}</div>}
      {canEdit && (
        <div className="col-span-2 flex justify-end lg:col-span-1">
          <Link href={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`} title="Edit" className="btn btn-quiet size-11 !p-0"><Pencil className="size-4" /></Link>
          {p.status === "published" ? <ActionButton action={() => setProductStatus(p.id, "draft")} label={`Unpublish ${p.name}`} className="btn btn-quiet size-11 !p-0"><EyeOff className="size-4" /></ActionButton> : <ActionButton action={() => setProductStatus(p.id, "published")} label={`Publish ${p.name}`} className="btn btn-quiet size-11 !p-0"><Eye className="size-4" /></ActionButton>}
          {p.status !== "archived" && <ActionButton action={() => setProductStatus(p.id, "archived")} label={`Archive ${p.name}`} confirm={`“${p.name}” will be hidden from the website. You can publish it again later.`} confirmLabel="Archive" className="btn btn-quiet size-11 !p-0"><Archive className="size-4" /></ActionButton>}
          <ActionButton action={() => deleteProduct(p.id)} label={`Delete ${p.name}`} confirm={`“${p.name}” and its reviews will be permanently deleted. This cannot be undone. To hide it for now, use Archive.`} className="btn btn-quiet size-11 !p-0"><Trash2 className="size-4" /></ActionButton>
        </div>
      )}
    </li>
  );
}
