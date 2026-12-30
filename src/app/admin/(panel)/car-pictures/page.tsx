import type { Metadata } from "next";
import { Empty, PageHead, Pager, Panel } from "@/components/admin/parts";
import { AddCustomer, CustomerCard, StudioForm } from "@/components/admin/studio-form";
import { requireAdmin } from "@/lib/auth";
import { SITE_URL } from "@/lib/env";
import { formatDateTime } from "@/lib/format";
import { studioLimits, studioUse } from "@/lib/studio-limit";

export const metadata: Metadata = { title: "Car previews" };
const SIZE = 20;
export default async function CarPicturesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { db } = await requireAdmin("super"), sp = await searchParams, q = (sp.q ?? "").trim().toLowerCase().slice(0, 80), page = Math.max(1, Math.trunc(Number(sp.page)) || 1);
  const list = db.from("preview_customers").select("*, preview_unlocks(id, product_name, car, colour, fuel, created_at)", { count: "exact" }).order("created_at", { ascending: false }).order("created_at", { referencedTable: "preview_unlocks", ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  const [{ daily, price }, { data, count, error }] = await Promise.all([studioLimits(), q ? list.ilike("email", `%${q.replace(/[\\%_]/g, "\\$&")}%`) : list]), { used, again } = await studioUse(daily);
  if (error) throw new Error(error.message);
  return (
    <><PageHead title="Car Previews" text="Customers pay your team to see a product on their own car. After they have paid, add their email here and send them the access code. Each product works for one car in one colour." />
      <div className="grid gap-6 xl:grid-cols-[1fr_24rem] xl:items-start">
        <div className="grid min-w-0 gap-6">
          <Panel title="Allow a customer"><AddCustomer price={price} /></Panel>
          <section aria-labelledby="customers"><div className="mb-3 flex flex-wrap items-end justify-between gap-3"><h2 id="customers" className="font-heading text-2xl font-bold">Customers</h2><form className="flex gap-2"><input name="q" type="search" defaultValue={q} aria-label="Search by email" placeholder="Search by email" className="field" /><button className="btn btn-outline">Search</button></form></div>
            {data.length ? <ul className="space-y-4">{data.map((c) => <CustomerCard key={c.id} siteUrl={SITE_URL} c={{ id: c.id, email: c.email, name: c.name, phone: c.phone, note: c.note, code: c.code, allowed: c.allowed, active: c.is_active, seen: c.last_seen_at ? `Signed in ${formatDateTime(c.last_seen_at)}` : "Not signed in yet", unlocks: c.preview_unlocks.map((u) => ({ id: u.id, text: `${u.product_name} on ${u.car}, ${[u.colour, u.fuel].filter(Boolean).join(", ")} (${formatDateTime(u.created_at)})` })) }} />)}</ul> : <Empty>{q ? "No customer with this email." : "No customers yet."}</Empty>}
            <Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} href={(n) => `/admin/car-pictures?${new URLSearchParams({ ...(q && { q }), page: String(n) })}`} /></section>
        </div>
        <div className="grid gap-6">
          <Panel title="New pictures used"><p className="font-heading text-4xl font-bold text-white">{used} of {daily}</p><p className="mt-2 text-sm">{again ? `The count starts again on ${formatDateTime(again)}.` : "No new pictures in the last 24 hours."} Each new picture costs about ₹6 from your Google credit. A picture that was made before is free.</p></Panel>
          <Panel title="Price and daily limit" text="A change works at once. When the limit is reached, a customer keeps the unlocked product and sees the picture the next day."><StudioForm key={`${daily}-${price}`} daily={daily} price={price} /></Panel>
        </div>
      </div></>
  );
}
