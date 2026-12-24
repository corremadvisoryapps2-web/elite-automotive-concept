import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PolicyForm, SectionForm } from "@/components/admin/content-forms";
import { FaqManager } from "@/components/admin/lists";
import { PageHead, Panel } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import type { Section } from "@/lib/types";

export const metadata: Metadata = { title: "Pages and policies" };
export default async function PagesAdmin() {
  const { admin, db } = await requireAdmin();
  if (!admin.can("content") && !admin.can("settings")) redirect("/admin?denied=1");
  const [sections, faqs, policies] = await Promise.all([db.from("page_sections").select("*, media(*)").in("page", ["about", "contact"]).order("page").order("sort_order"), db.from("faqs").select("*").order("sort_order"), db.from("policy_pages").select("*").order("title")]);
  const list = (page: string) => ((sections.data ?? []) as unknown as Section[]).filter((s) => s.page === page).map((s) => <SectionForm key={s.key} section={s} fields={{ items: s.key === "commitment" ? "short" : undefined, cta: s.key === "closing" }} canUpload={admin.can("media")} />);
  return (
    <>
      <PageHead title="Pages and Policies" />
      <div className="space-y-8">
        {admin.can("settings") && <section><h2 className="font-heading text-2xl font-bold">Policies</h2><p className="mt-1 mb-4 max-w-2xl text-sm leading-relaxed">These are templates. They need your approval, and ideally a check by a legal adviser, before you publish them.</p><div className="space-y-3">{(policies.data ?? []).map((p) => <PolicyForm key={p.slug} policy={p} />)}</div></section>}
        {admin.can("content") && <><section><h2 className="mb-4 font-heading text-2xl font-bold">About page</h2><div className="space-y-3">{list("about")}</div></section><section><h2 className="mb-4 font-heading text-2xl font-bold">Contact page</h2><div className="space-y-3">{list("contact")}</div></section><Panel title="Frequently asked questions"><FaqManager faqs={faqs.data ?? []} /></Panel></>}
      </div>
    </>
  );
}
