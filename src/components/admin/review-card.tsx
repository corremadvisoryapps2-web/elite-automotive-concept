"use client";
import { BadgeCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { Stars } from "@/components/ui/stars";
import { deleteReview, moderateReview, respondToReview, setVerifiedPurchase } from "@/lib/actions/reviews";
import { formatDate } from "@/lib/format";
import type { Row } from "@/lib/types";
import { ActionButton, useAction } from "./ui";

export type AdminReview = Row<"reviews"> & { email: string; product: { id: string; name: string } | null; photos: string[] };
export function ReviewCard({ review: r }: { review: AdminReview }) {
  const [reply, setReply] = useState(r.admin_response);
  const { act, pending } = useAction();
  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><Stars rating={r.rating} /><h2 className="mt-1 font-heading text-xl font-bold">{r.title}</h2><p className="text-sm">{r.customer_name}, <a href={`mailto:${r.email}`} className="text-electric underline">{r.email}</a>, {formatDate(r.created_at)}</p><p className="text-sm">{r.product?.name}{r.vehicle && `. Car: ${r.vehicle}`}</p></div>
        <span className={`rounded border px-2.5 py-1 text-xs font-medium ${{ pending: "border-limited text-limited", approved: "border-in-stock text-in-stock", rejected: "border-out-stock text-danger-text", hidden: "border-edge text-silver" }[r.status]}`}>{{ pending: "Pending", approved: "Approved", rejected: "Rejected", hidden: "Hidden" }[r.status]}</span></div>
      <p className="mt-4 leading-relaxed whitespace-pre-line text-white">{r.body}</p>
      {r.photos.length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{r.photos.map((src, i) => <li key={src}><a href={src} target="_blank" rel="noopener noreferrer"><img src={src} alt={`Review photo ${i + 1}`} className="size-24 rounded object-cover" /></a></li>)}</ul>}
      <div className="mt-5 flex flex-wrap gap-2">
        {r.status !== "approved" && <ActionButton className="btn btn-primary" action={() => moderateReview(r.id, "approved")}>Approve</ActionButton>}
        {r.status === "pending" && <ActionButton action={() => moderateReview(r.id, "rejected")}>Reject</ActionButton>}
        {r.status === "approved" && <ActionButton action={() => moderateReview(r.id, "hidden")}>Hide</ActionButton>}
        <ActionButton action={() => setVerifiedPurchase(r.id, !r.is_verified_purchase)} confirm={r.is_verified_purchase ? undefined : "Mark this only if you have checked your sales records and this customer really bought this product."} confirmLabel="Mark as Verified"><BadgeCheck className={`size-4 ${r.is_verified_purchase ? "text-in-stock" : ""}`} aria-hidden="true" />{r.is_verified_purchase ? "Remove Verified Label" : "Mark Verified Purchase"}</ActionButton>
        <ActionButton className="btn btn-quiet" confirm="This review and its photos will be permanently deleted." action={() => deleteReview(r.id)}><Trash2 className="size-4" aria-hidden="true" />Delete</ActionButton>
      </div>
      <div className="mt-5 border-t border-carbon pt-4"><label className="label" htmlFor={`r-${r.id}`}>Public reply</label><textarea id={`r-${r.id}`} rows={2} maxLength={2000} className="field" value={reply} onChange={(e) => setReply(e.target.value)} />{reply !== r.admin_response && <button type="button" disabled={pending} className="btn btn-outline mt-2" onClick={() => act(() => respondToReview(r.id, reply))}>Save Reply</button>}</div>
    </article>
  );
}
