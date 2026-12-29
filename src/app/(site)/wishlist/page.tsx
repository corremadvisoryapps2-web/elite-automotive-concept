import type { Metadata } from "next";
import { Breadcrumbs, PageIntro } from "@/components/site/breadcrumbs";
import { WishlistView } from "@/components/site/wishlist-view";
import { SITE_URL } from "@/lib/env";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Your Wishlist", path: "/wishlist", description: "Save the parts you like and ask for one quotation for your whole build.", noindex: true });
export default function WishlistPage() {
  return (<><Breadcrumbs trail={[{ name: "Wishlist", href: "/wishlist" }]} /><PageIntro title="Your Wishlist" text="Saved on this device only. Ask for one quotation for everything." /><div className="wrap pb-24"><WishlistView siteUrl={SITE_URL} /></div></>);
}
