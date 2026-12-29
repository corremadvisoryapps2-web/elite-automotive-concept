import type { Metadata } from "next";
import { Check, Mail, Phone, RotateCcw, Trash2 } from "lucide-react";
import Link from "next/link";
import { Empty, PageHead, Pager } from "@/components/admin/parts";
import { ActionButton } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/icons";
import { deleteEnquiry, markEnquiry } from "@/lib/actions/enquiries";
import { requireAdmin } from "@/lib/auth";
import { FIT_LABEL } from "@/lib/fit";
import { formatDateTime, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Quotation requests" };
type Item = { name: string; slug: string; price: number | null; from: boolean; fitting: number | null; unverified: boolean; fit: "listed" | "year" | "universal" | "no" };
const SIZE = 20;
/** Ten digits without a country code are an Indian number. */
const intl = (n: string) => { const d = n.replace(/\D/g, "").replace(/^0+/, ""); return d.length === 10 ? `91${d}` : d; };

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ show?: string; page?: string }> }) {
  const { db } = await requireAdmin("enquiries"), q = await searchParams, done = q.show === "done", page = Math.max(1, Math.trunc(Number(q.page)) || 1);
  const { data, count, error } = await db.from("enquiries").select("*", { count: "exact" }).eq("is_done", done).order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  if (error) throw new Error(error.message);
  return (
    <>
      <PageHead title="Quotation requests" text="Sent from Build Your Car. These are private details: use them only to answer the customer, and delete a request when you no longer need it." />
      <nav aria-label="Show" className="mb-5 flex gap-1">{([["", "New"], ["done", "Answered"]] as const).map(([k, l]) => <Link key={k} href={`/admin/enquiries${k && `?show=${k}`}`} aria-current={(k === "done") === done ? "page" : undefined} className={`btn ${(k === "done") === done ? "btn-primary" : "btn-quiet"}`}>{l}</Link>)}</nav>
      {!data.length ? <Empty>{done ? "No answered requests yet." : "No new requests."}</Empty> : <ul className="space-y-4">{data.map((e) => { const items = e.items as unknown as Item[], total = Number(e.parts_total) + Number(e.fitting_total); return (
        <li key={e.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-heading text-2xl font-bold">{e.name}</h2><p>{e.car}{e.colour && `, ${e.colour.toLowerCase()}`}{e.city && `. ${e.city}`}</p></div><time dateTime={e.created_at} className="text-sm">{formatDateTime(e.created_at)}</time></div>
          <ul className="mt-4 divide-y divide-carbon border-y border-carbon text-sm">{items.map((i) => <li key={i.slug} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2.5"><span className="min-w-0 flex-1 basis-56"><Link href={`/products/${i.slug}`} target="_blank" className="text-white underline-offset-4 hover:underline">{i.name}</Link><span className="block">{i.fit === "no" ? <span className="text-limited">Not listed for this car. Check the fit</span> : FIT_LABEL[i.fit].replace(/We confirm.*/, "Please confirm")}{i.unverified && ". Road-use approval not verified"}</span></span><span className="text-white">{i.price === null ? "To quote" : `${i.from ? "From " : ""}${formatPrice(i.price)}`}{i.fitting !== null && <span className="block text-right text-xs">Fitting {formatPrice(i.fitting)}</span>}</span></li>)}</ul>
          <p className="mt-3 text-white">{total > 0 ? `Website estimate: ${formatPrice(total)}` : "No prices on the website yet"}{e.to_quote > 0 && `, ${e.to_quote} ${e.to_quote === 1 ? "part" : "parts"} to quote`}{e.budget && `. Budget: ${e.budget}`}</p>
          {e.message && <p className="mt-3 border-l-2 border-electric pl-4 whitespace-pre-line">{e.message}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-2"><a href={`https://wa.me/${intl(e.phone)}?text=${encodeURIComponent(`Hello ${e.name}, this is Elite Automotive Concepts. Thank you for your build request for your ${e.car}.\n${e.link}`)}`} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp text-midnight"><WhatsAppIcon className="size-4" />WhatsApp</a><a href={`tel:+${intl(e.phone)}`} className="btn btn-outline"><Phone className="size-4" aria-hidden="true" />{e.phone}</a>{e.email && <a href={`mailto:${e.email}`} className="btn btn-outline break-all"><Mail className="size-4" aria-hidden="true" />{e.email}</a>}{e.link && <a href={e.link} target="_blank" className="btn btn-quiet">Open Build</a>}
            <span className="text-sm">{e.contact_by === "call" ? "Wants a call" : "Prefers WhatsApp"}</span>
            <span className="ml-auto flex"><ActionButton className="btn btn-quiet" action={markEnquiry.bind(null, e.id, !done)}>{done ? <RotateCcw className="size-4" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}{done ? "Move to New" : "Mark Answered"}</ActionButton><ActionButton className="btn btn-quiet size-11 !p-0" label={`Delete the request from ${e.name}`} confirm="This request and the customer's details will be deleted for good." action={deleteEnquiry.bind(null, e.id)}><Trash2 className="size-4" /></ActionButton></span></div>
        </li>); })}</ul>}
      <Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} href={(n) => `/admin/enquiries?${new URLSearchParams({ ...(done ? { show: "done" } : {}), page: String(n) })}`} />
    </>
  );
}
