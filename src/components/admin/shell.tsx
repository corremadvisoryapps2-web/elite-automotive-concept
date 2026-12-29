"use client";
import { Boxes, Camera, CarFront, ExternalLink, FileText, History, House, Images, Inbox, LayoutDashboard, LayoutGrid, LogOut, Menu, MessageSquareText, Package, Settings, Sparkles, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/lib/actions/account";

const LINKS = [
  ["/admin", "Dashboard", LayoutDashboard, null], ["/admin/products", "Products", Package, "products|stock"], ["/admin/enquiries", "Quotation requests", Inbox, "enquiries"], ["/admin/reviews", "Reviews", MessageSquareText, "reviews"],
  ["/admin/media", "Media library", Images, "media"], ["/admin/categories", "Categories", Boxes, "categories"], ["/admin/vehicles", "Cars", CarFront, "vehicles"],
  ["/admin/garage", "The Elite Garage", Camera, "content"], ["/admin/collections", "Collections", LayoutGrid, "content"], ["/admin/homepage", "Homepage", House, "content"], ["/admin/pages", "Pages & policies", FileText, "content|settings"],
  ["/admin/settings", "Settings", Settings, "settings"], ["/admin/car-pictures", "AI car pictures", Sparkles, "super"], ["/admin/users", "Admin users", Users, "super"], ["/admin/activity", "Activity log", History, "super"],
] as const;

export function AdminShell({ name, role, isSuper, permissions, pendingReviews, newEnquiries, children }: { name: string; role: string; isSuper: boolean; permissions: string[]; pendingReviews: number; newEnquiries: number; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState(path);
  if (last !== path) { setLast(path); setOpen(false); }
  const links = LINKS.filter(([, , , p]) => !p || isSuper || p.split("|").some((x) => permissions.includes(x)));
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 z-30 border-b border-carbon bg-graphite lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between px-4 py-3 lg:px-5 lg:py-5">
          <Link href="/admin" aria-label="Dashboard"><img src="/brand/logo.webp" alt="Elite Automotive Concepts" width={710} height={248} className="logo h-11 w-auto lg:h-16" /></Link>
          <button type="button" className="btn btn-quiet size-11 !p-0 lg:hidden" aria-expanded={open} aria-controls="admin-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X className="size-6" /> : <Menu className="size-6" />}</button>
        </div>
        <div id="admin-nav" className={`${open ? "block" : "hidden"} max-h-[calc(100dvh-4.5rem)] overflow-y-auto pb-4 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col`}>
          <nav aria-label="Admin" className="flex-1 px-2">
            {links.map(([href, label, Icon]) => {
              const active = href === "/admin" ? path === href : path.startsWith(href);
              return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded px-3 text-sm font-medium ${active ? "bg-carbon text-electric" : "text-silver hover:bg-carbon hover:text-white"}`}><Icon className="size-4.5" aria-hidden="true" />{label}{([["/admin/reviews", pendingReviews, "pending"], ["/admin/enquiries", newEnquiries, "new"]] as const).map(([h, n, word]) => h === href && n > 0 && <span key={h} className="ml-auto rounded-full bg-electric px-2 py-0.5 text-xs font-semibold text-midnight">{n}<span className="sr-only"> {word}</span></span>)}</Link>;
            })}
          </nav>
          <div className="mt-4 border-t border-carbon px-2 pt-3 text-sm">
            <p className="px-3 pb-2"><span className="block truncate font-medium text-white">{name}</span>{role}</p>
            <a href="/" target="_blank" className="flex min-h-11 items-center gap-3 rounded px-3 hover:bg-carbon hover:text-white"><ExternalLink className="size-4.5" aria-hidden="true" />View website</a>
            <form action={logout}><button className="flex min-h-11 w-full items-center gap-3 rounded px-3 hover:bg-carbon hover:text-white"><LogOut className="size-4.5" aria-hidden="true" />Sign out</button></form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-8"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}
