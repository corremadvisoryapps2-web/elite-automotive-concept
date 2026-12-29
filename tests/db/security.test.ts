import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { client, service } from "../helpers";

const tag = `t${Date.now()}`, password = "TestPassw0rd99";
const anon = client(), stranger = client(), manager = client(), limited = client(), off = client();
const ids: string[] = [];
let offId = "";
let managerId = "";
let product: { id: string }, draft: { id: string }, review: { id: string };

async function login(c: ReturnType<typeof client>, name: string, perms: string[] | null, active = true) {
  const email = `${name}-${tag}@example.test`;
  const { data } = await service.auth.admin.createUser({ email, password, email_confirm: true });
  const id = data.user!.id; ids.push(id);
  if (perms) {
    await service.from("admin_profiles").insert({ id, email, role_id: "catalogue_manager", is_active: active });
    if (perms.length) await service.from("admin_permissions").insert(perms.map((permission_id) => ({ admin_id: id, permission_id })));
  }
  const { error } = await c.auth.signInWithPassword({ email, password });
  expect(error).toBeNull();
  return id;
}
const blocked = (r: { data: unknown; error: unknown }) => expect(!!r.error || !r.data || (r.data as unknown[]).length === 0).toBe(true);

beforeAll(async () => {
  product = (await service.from("products").select("id").eq("status", "published").limit(1).single()).data!;
  draft = (await service.from("products").insert({ name: `Secret ${tag}`, sku: `T-${tag}`.toUpperCase(), slug: `secret-${tag}`, price: 123, short_description: "x" }).select("id").single()).data!;
  await service.from("products").update({ price: 98765, sale_price: 87654, show_price: false }).eq("id", product.id);
  review = (await service.from("reviews").insert({ product_id: product.id, customer_name: "Tester", rating: 5, title: "Hidden", body: "Waiting for approval" }).select("id").single()).data!;
  await service.from("contact_clicks").insert({ product_id: product.id, channel: "phone", page_path: "/", visitor_hash: tag }).throwOnError();
  await service.from("review_private").insert({ review_id: review.id, email: "private@example.test" });
  await Promise.all([login(stranger, "stranger", null), login(manager, "manager", ["products", "stock", "media", "reviews"]).then((id) => { managerId = id; }), login(limited, "limited", ["stock"]), login(off, "off", ["products", "stock"], false).then((id) => { offId = id; })]);
});
afterAll(async () => {
  await service.from("contact_clicks").delete().eq("visitor_hash", tag);
  await service.from("reviews").delete().eq("id", review.id);
  await service.from("products").delete().eq("id", draft.id);
  await service.from("products").update({ price: null, sale_price: null }).eq("id", product.id);
  for (const id of ids) await service.auth.admin.deleteUser(id);
});

for (const [who, c] of [["a visitor", anon], ["a signed-in person who is not an admin", stranger], ["a deactivated admin", off]] as const) {
  describe(who, () => {
    it("never sees drafts", async () => {
      const { data } = await c.from("products").select("id");
      if (c === anon) expect(data!.length).toBeGreaterThan(0);
      expect(data!.some((p) => p.id === draft.id)).toBe(false);
    });
    it("cannot read hidden prices", async () => {
      const { data } = await c.from("products").select("*").eq("id", product.id);
      expect(JSON.stringify(data ?? "")).not.toMatch(/98765|87654/);
      expect(JSON.stringify((await c.from("products").select("display_price, display_sale_price").eq("id", product.id)).data)).not.toMatch(/98765|87654/);
      expect(JSON.stringify((await c.from("products").select("sale_price").eq("id", product.id)).data ?? "")).not.toContain("87654");
      const direct = await c.from("products").select("price").eq("id", product.id);
      expect(JSON.stringify(direct.data ?? "")).not.toContain("98765");
    });
    it("cannot see pending reviews or customer emails", async () => {
      blocked(await c.from("reviews").select("id").eq("id", review.id));
      blocked(await c.from("review_private").select("*"));
    });
    it("cannot read private tables", async () => {
      const own = c === off ? ["admin_profiles", "admin_permissions"] : [];                  // staff may read their own row, checked below
      for (const t of ["admin_profiles", "admin_permissions", "admin_activity_logs", "rate_limits", "product_views", "contact_clicks", "site_visits", "review_private"].filter((t) => !own.includes(t))) {
        expect((await service.from(t).select("*").limit(1)).error).toBeNull();               // the table exists, so an empty answer means access was refused
        blocked(await c.from(t).select("*").limit(1));
      }
      if (own.length) expect(((await c.from("admin_profiles").select("id")).data ?? []).every((r) => r.id === offId)).toBe(true);
    });
    it("cannot change anything", async () => {
      blocked(await c.from("products").update({ name: "Hacked" }).eq("id", product.id).select("id"));
      blocked(await c.from("products").delete().eq("id", product.id).select("id"));
      blocked(await c.from("reviews").insert({ product_id: product.id, customer_name: "Fake", rating: 5, title: "Fake", body: "Fake review text", status: "approved" }).select("id"));
      blocked(await c.from("site_settings").update({ whatsapp_number: "911111111111" }).eq("id", 1).select("id"));
      expect((await c.rpc("set_stock_status", { p_product: product.id, p_status: "out_of_stock" })).error).not.toBeNull();
      expect((await c.rpc("save_product", { p: { name: "x" } })).error).not.toBeNull();
      const stats = await c.rpc("dashboard_stats", { p_from: "2020-01-01", p_to: "2030-01-01" });   // refused, or empty because the rows are hidden
      expect(stats.error ? 0 : stats.data.views + stats.data.visitors + stats.data.whatsapp + stats.data.phone).toBe(0);
      expect((await c.rpc("make_super_admin", { p_email: `stranger-${tag}@example.test` })).error).not.toBeNull();
      expect((await c.rpc("track_contact_click", { p_product: product.id, p_channel: "phone", p_page: "/", p_visitor: "x" })).error).not.toBeNull();
    });
    it("cannot upload or list files", async () => {
      for (const b of ["media", "incoming", "review-photos"]) {
        expect((await c.storage.from(b).upload(`x-${tag}.txt`, "hello")).error).not.toBeNull();
        expect((await c.storage.from(b).list()).data ?? []).toHaveLength(0);
      }
    });
  });
}

describe("a Catalogue Manager", () => {
  it("can see drafts and change products", async () => {
    expect((await manager.from("products").select("id").eq("id", draft.id)).data).toHaveLength(1);
    expect((await manager.rpc("set_stock_status", { p_product: draft.id, p_status: "limited_stock" })).error).toBeNull();
  });
  it("cannot change settings, other admins or their own permissions", async () => {
    blocked(await manager.from("site_settings").update({ email: "x@example.test" }).eq("id", 1).select("id"));
    blocked(await manager.from("admin_permissions").insert({ admin_id: ids[1], permission_id: "settings" }).select("*"));
    blocked(await manager.from("admin_profiles").update({ role_id: "super_admin" }).eq("email", `manager-${tag}@example.test`).select("id"));
    blocked(await manager.from("admin_activity_logs").select("id").limit(1));
  });
});
describe("staff with only the stock permission", () => {
  it("can change stock but nothing else", async () => {
    expect((await limited.rpc("set_stock_status", { p_product: draft.id, p_status: "in_stock" })).error).toBeNull();
    blocked(await limited.from("products").update({ name: "Nope" }).eq("id", draft.id).select("id"));
    blocked(await limited.from("review_private").select("*"));
  });
});
describe("customer cars", () => {
  it("stay private until published, need the owner's permission, and only content staff can change them", async () => {
    const media = (await service.from("media").select("id").eq("kind", "image").limit(1).single()).data!, row = { slug: `b-${tag}`, title: "Hidden car", car: "Test", after_media_id: media.id };
    const { data: b } = await service.from("builds").insert(row).select("id").single();
    try {
      blocked(await anon.from("builds").select("id").eq("id", b!.id)); blocked(await anon.from("builds").insert({ ...row, slug: `c-${tag}` }).select("id")); blocked(await manager.from("builds").update({ title: "Changed" }).eq("id", b!.id).select("id"));
      expect((await service.from("builds").update({ is_published: true }).eq("id", b!.id)).error).not.toBeNull();
      await service.from("builds").update({ is_published: true, has_consent: true }).eq("id", b!.id).throwOnError(); expect((await anon.from("builds").select("id").eq("id", b!.id)).data).toHaveLength(1);
    } finally { await service.from("builds").delete().eq("id", b!.id); }
  });
});
describe("quotation requests", () => {
  it("can be read only by staff with the permission, and nobody can write them from a browser", async () => {
    const row = { name: `Buyer ${tag}`, phone: "9999999999", car: "Test car", items: [] };
    blocked(await anon.from("enquiries").insert(row).select("id")); blocked(await manager.from("enquiries").insert(row).select("id"));
    const { data: e } = await service.from("enquiries").insert(row).select("id").single().throwOnError();
    try {
      for (const who of [anon, manager, limited]) { blocked(await who.from("enquiries").select("*").eq("id", e!.id)); blocked(await who.from("enquiries").delete().eq("id", e!.id).select("id")); }
      await service.from("admin_permissions").insert({ admin_id: managerId, permission_id: "enquiries" }).throwOnError();
      expect((await manager.from("enquiries").select("id").eq("id", e!.id)).data).toHaveLength(1); expect((await manager.from("enquiries").update({ is_done: true }).eq("id", e!.id)).error).toBeNull(); blocked(await manager.from("enquiries").update({ phone: "1" }).eq("id", e!.id).select("id"));
    } finally { await service.from("enquiries").delete().eq("id", e!.id); await service.from("admin_permissions").delete().eq("admin_id", managerId).eq("permission_id", "enquiries"); }
  });
});
describe("collections", () => {
  it("are public only when published, and only content staff can change them", async () => {
    const { data: c } = await service.from("collections").insert({ slug: `c-${tag}`, name: "Hidden", look: "black" }).select("id").single().throwOnError();
    try { blocked(await anon.from("collections").select("id").eq("id", c!.id)); blocked(await anon.from("collections").update({ name: "x" }).eq("slug", "black-edition").select("id")); blocked(await manager.from("collections").update({ name: "x" }).eq("id", c!.id).select("id")); }
    finally { await service.from("collections").delete().eq("id", c!.id); }
  });
});
describe("data rules", () => {
  it("refuses to publish a policy with open questions", async () => {
    const { data } = await service.from("policy_pages").select("slug, body").ilike("body", "%[OWNER TO CONFIRM%").limit(1).single();
    expect((await service.from("policy_pages").update({ is_published: true }).eq("slug", data!.slug)).error).not.toBeNull();
  });
  it("closes public sign-up", async () => { expect((await client().auth.signUp({ email: `new-${tag}@example.test`, password })).error).not.toBeNull(); });
});
