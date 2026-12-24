import type { Metadata } from "next";
import { Empty, PageHead, Pager } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Activity log" };
const SIZE = 50;
export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { db } = await requireAdmin("super");
  const page = Math.max(1, Math.trunc(Number((await searchParams).page)) || 1);
  const { data, count, error } = await db.from("admin_activity_logs").select("*", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  if (error) throw new Error(error.message);
  return (
    <><PageHead title="Activity Log" text="Who changed what, and when. Entries cannot be edited." />
      {data.length === 0 ? <Empty>Nothing yet.</Empty> : <div className="card overflow-x-auto"><table className="w-full min-w-[40rem] text-left text-sm"><thead className="border-b border-carbon text-white"><tr>{["When", "Who", "Action", "Item"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead><tbody className="divide-y divide-carbon">{data.map((a) => <tr key={a.id}><td className="px-4 py-2.5 whitespace-nowrap">{formatDateTime(a.created_at)}</td><td className="px-4 py-2.5">{a.admin_email}</td><td className="px-4 py-2.5">{a.action}</td><td className="px-4 py-2.5 text-white">{a.entity}{a.summary && `: ${a.summary}`}</td></tr>)}</tbody></table></div>}
      <Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} href={(n) => `/admin/activity?page=${n}`} /></>
  );
}
