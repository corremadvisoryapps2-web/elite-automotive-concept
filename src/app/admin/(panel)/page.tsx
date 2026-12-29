import Link from "next/link";
import { PageHead, Panel } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime, todayInIndia } from "@/lib/format";

const RANGES = { "1": "Today", "7": "Last 7 days", "30": "Last 30 days", "90": "Last 90 days", "365": "Last 12 months" } as const;
type Stats = { visitors: number; views: number; whatsapp: number; instagram: number; phone: number; top_viewed: { id: string; name: string; n: number }[]; top_contacted: { id: string; name: string; n: number; whatsapp: number; instagram: number; phone: number }[] };

function Tile({ label, value, href }: { label: string; value: number; href?: string }) { const body = <><p className="text-sm">{label}</p><p className="mt-1 font-heading text-4xl leading-none font-bold text-white">{value.toLocaleString("en-IN")}</p></>; return href ? <Link href={href} className="card block p-4 hover:border-metallic">{body}</Link> : <div className="card p-4">{body}</div>; }

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string; denied?: string; password?: string }> }) {
  const { admin, db } = await requireAdmin();
  const q = await searchParams;
  const isDate = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
  const today = todayInIndia();
  const custom = isDate(q.from) && isDate(q.to);
  const range = q.range && q.range in RANGES ? (q.range as keyof typeof RANGES) : "30";
  const fromDay = custom ? q.from! : new Date(Date.parse(today) - (Number(range) - 1) * 864e5).toISOString().slice(0, 10);
  const toDay = custom ? q.to! : today;
  const [from, to] = [`${fromDay}T00:00:00+05:30`, `${toDay}T23:59:59.999+05:30`];

  const count = (r: { count: number | null }) => r.count ?? 0;
  const products = () => db.from("products").select("id", { count: "exact", head: true });
  const reviews = () => db.from("reviews").select("id", { count: "exact", head: true });
  const [total, live, draft, inStock, limited, out, approved, pending, stats, activity, settings, asks] = await Promise.all([
    products(), products().eq("status", "published"), products().eq("status", "draft"), products().eq("stock_status", "in_stock"), products().eq("stock_status", "limited_stock"), products().eq("stock_status", "out_of_stock"), reviews().eq("status", "approved"), reviews().eq("status", "pending"),
    admin.can("analytics") ? db.rpc("dashboard_stats", { p_from: from, p_to: to }) : null,
    admin.isSuper ? db.from("admin_activity_logs").select("*").order("created_at", { ascending: false }).limit(8) : null,
    db.from("site_settings").select("whatsapp_number, phone_number, instagram_username, address, email").single(),
    admin.can("enquiries") ? db.from("enquiries").select("id", { count: "exact", head: true }).eq("is_done", false) : null,
  ]);
  const s = stats?.data as Stats | null | undefined;
  const { data: policies } = await db.from("policy_pages").select("slug").eq("is_published", false);
  const todo = admin.can("settings") ? [
    ...(!settings.data?.whatsapp_number || !settings.data?.phone_number || !settings.data?.instagram_username ? [["/admin/settings", "Add your WhatsApp, Instagram and phone details so customers can contact you"]] : []),
    ...(policies?.length ? [["/admin/pages", `Complete and publish ${policies.length} policy ${policies.length === 1 ? "page" : "pages"}`]] : []),
  ] : [];
  const link = admin.can("products") || admin.can("stock");
  return (
    <>
      <PageHead title={`Welcome, ${admin.name.split(/[ @]/)[0]}`} />
      {q.denied && <p role="alert" className="card mb-5 border-limited p-4 text-white">You do not have permission to open that page. Ask your Super Admin if you need access.</p>}
      {q.password && <p role="status" className="card mb-5 border-in-stock p-4 text-white">Your new password is saved.</p>}
      {todo.length > 0 && <Panel title="Before you go live" className="mb-6 border-limited"><ul className="list-disc space-y-1.5 pl-5">{todo.map(([href, text]) => <li key={href}><Link href={href} className="text-electric underline underline-offset-4">{text}</Link></li>)}</ul></Panel>}
      {!!asks?.count && <Link href="/admin/enquiries" className="card mb-6 flex items-center justify-between gap-4 border-electric p-5 text-white hover:bg-carbon"><span className="font-heading text-2xl font-bold">{asks.count} new quotation {asks.count === 1 ? "request" : "requests"}</span><span className="text-electric underline underline-offset-4">Open</span></Link>}
      <h2 className="mb-3 font-heading text-xl font-bold">Catalogue</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Total products" value={count(total)} href={link ? "/admin/products" : undefined} /><Tile label="Published" value={count(live)} href={link ? "/admin/products?status=published" : undefined} /><Tile label="Drafts" value={count(draft)} href={link ? "/admin/products?status=draft" : undefined} /><Tile label="In stock" value={count(inStock)} href={link ? "/admin/products?stock=in_stock" : undefined} />
        <Tile label="Limited stock" value={count(limited)} href={link ? "/admin/products?stock=limited_stock" : undefined} /><Tile label="Out of stock" value={count(out)} href={link ? "/admin/products?stock=out_of_stock" : undefined} /><Tile label="Approved reviews" value={count(approved)} /><Tile label="Pending reviews" value={count(pending)} href={admin.can("reviews") ? "/admin/reviews" : undefined} />
      </div>
      {s && (
        <>
          <div className="mt-8 mb-3 flex flex-wrap items-end justify-between gap-3"><h2 className="font-heading text-xl font-bold">Customer interest</h2>
            <div className="flex flex-wrap items-end gap-2">
              <nav aria-label="Date range" className="flex flex-wrap gap-1">{Object.entries(RANGES).map(([k, l]) => <Link key={k} href={`/admin?range=${k}`} aria-current={!custom && range === k ? "true" : undefined} className={`btn min-h-10 !px-3 ${!custom && range === k ? "btn-primary" : "btn-quiet"}`}>{l}</Link>)}</nav>
              <form className="flex flex-wrap items-center gap-2"><input type="date" name="from" aria-label="From date" defaultValue={fromDay} max={today} className="field !min-h-10 !w-auto text-sm" /><input type="date" name="to" aria-label="To date" defaultValue={toDay} max={today} className="field !min-h-10 !w-auto text-sm" /><button className="btn btn-outline min-h-10">Show</button></form>
            </div></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5"><Tile label="Daily visitors" value={s.visitors} /><Tile label="Product views" value={s.views} /><Tile label="WhatsApp clicks" value={s.whatsapp} /><Tile label="Instagram clicks" value={s.instagram} /><Tile label="Call clicks" value={s.phone} /></div>
          <p className="mt-2 text-sm">Clicks show interest. They are not confirmed enquiries or sales. A person visiting on two days counts as two daily visitors.</p>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Panel title="Most viewed products">{s.top_viewed.length ? <ol className="divide-y divide-carbon">{s.top_viewed.map((p) => <li key={p.id} className="flex justify-between gap-4 py-2.5"><span className="text-white">{p.name}</span><span className="shrink-0">{p.n}</span></li>)}</ol> : <p>No product views in this period.</p>}</Panel>
            <Panel title="Most contacted products">{s.top_contacted.length ? <ol className="divide-y divide-carbon">{s.top_contacted.map((p) => <li key={p.id} className="py-2.5"><span className="flex justify-between gap-4 text-white"><span>{p.name}</span><span className="shrink-0">{p.n}</span></span><span className="text-sm">WhatsApp {p.whatsapp}, Instagram {p.instagram}, calls {p.phone}</span></li>)}</ol> : <p>No contact clicks in this period.</p>}</Panel>
          </div>
        </>
      )}
      {activity?.data && <Panel title="Recent activity" className="mt-6">{activity.data.length ? <ul className="divide-y divide-carbon">{activity.data.map((a) => <li key={a.id} className="flex flex-wrap justify-between gap-x-4 py-2.5 text-sm"><span><span className="text-white">{a.admin_email}</span> {a.action}, {a.entity}{a.summary && `: ${a.summary}`}</span><time dateTime={a.created_at}>{formatDateTime(a.created_at)}</time></li>)}</ul> : <p>Nothing yet.</p>}{activity.data.length > 0 && <Link href="/admin/activity" className="mt-3 inline-block text-sm text-electric underline underline-offset-4">See all activity</Link>}</Panel>}
    </>
  );
}
