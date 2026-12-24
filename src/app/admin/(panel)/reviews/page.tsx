import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHead, Pager } from "@/components/admin/parts";
import { ReviewCard } from "@/components/admin/review-card";
import { reviewPhotoUrls } from "@/lib/actions/media";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Reviews" };
const TABS = { pending: "Pending", approved: "Approved", hidden: "Hidden", rejected: "Rejected", all: "All" } as const;
const SIZE = 20;
export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const { db } = await requireAdmin("reviews");
  const q = await searchParams;
  const tab = q.status && q.status in TABS ? (q.status as keyof typeof TABS) : "pending";
  const page = Math.max(1, Math.trunc(Number(q.page)) || 1);
  let query = db.from("reviews").select("*, review_private(email), products(id, name), review_photos(path, sort_order)", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  if (tab !== "all") query = query.eq("status", tab);
  const { data, count, error } = await query;
  if (error) throw new Error(error.message);
  const paths = data.flatMap((r) => r.review_photos.map((p) => p.path));
  const urls = paths.length ? await reviewPhotoUrls(paths) : {};
  return (
    <>
      <PageHead title="Reviews" text="New reviews stay private until you approve them. Email addresses are never shown on the website." />
      <nav aria-label="Review status" className="mb-5 flex flex-wrap gap-2">{Object.entries(TABS).map(([k, l]) => <Link key={k} href={`/admin/reviews?status=${k}`} aria-current={k === tab ? "page" : undefined} className={`btn ${k === tab ? "btn-primary" : "btn-outline"}`}>{l}</Link>)}</nav>
      {data.length === 0 ? <Empty>{tab === "pending" ? "No reviews are waiting for you." : "No reviews here."}</Empty> : <div className="space-y-4">{data.map(({ review_private, products, review_photos, ...r }) => <ReviewCard key={r.id + r.status + r.admin_response} review={{ ...r, email: review_private?.email ?? "", product: products, photos: review_photos.sort((a, b) => a.sort_order - b.sort_order).map((p) => urls[p.path]).filter(Boolean) }} />)}</div>}
      <Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} href={(n) => `/admin/reviews?status=${tab}&page=${n}`} />
    </>
  );
}
