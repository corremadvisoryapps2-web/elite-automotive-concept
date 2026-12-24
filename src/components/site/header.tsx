"use client";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ContactButton } from "./contact";

export type NavCategory = { name: string; slug: string; children: { name: string; slug: string }[] };
type Logo = { src: string; width: number; height: number };

export function LogoImage({ logo, name, className }: { logo: Logo; name: string; className: string }) {
   
  return <img src={logo.src} width={logo.width} height={logo.height} alt={name} className={`logo w-auto ${className}`} />;
}

export function Header({ categories, logo, name }: { categories: NavCategory[]; logo: Logo; name: string }) {
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const [search, setSearch] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) { setLastPath(path); setMenu(false); setMega(false); setSearch(false); }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMega(false); setMenu(false); setSearch(false); } };
    const onClick = (e: MouseEvent) => { if (!megaRef.current?.contains(e.target as Node)) setMega(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("click", onClick); };
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [menu]);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const item = (href: string, label: string) => (
    <Link href={href} aria-current={active(href) ? "page" : undefined}
      className={`flex min-h-11 items-center border-b-2 px-1 text-sm font-medium whitespace-nowrap transition-colors hover:text-electric ${active(href) ? "border-electric text-white" : "border-transparent text-silver"}`}>{label}</Link>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-carbon bg-midnight">
      <div className="wrap flex h-18 items-center justify-between gap-4 lg:h-20">
        <Link href="/" className="shrink-0" aria-label={`${name}, home`}><LogoImage logo={logo} name="" className="h-12 max-w-52 object-contain sm:h-14 lg:h-16" /></Link>

        <nav aria-label="Main" className="hidden items-center gap-5 lg:flex xl:gap-7">
          {item("/", "Home")}
          {item("/products", "All Products")}
          <div ref={megaRef} className="static">
            <button type="button" aria-expanded={mega} aria-controls="mega-menu" onClick={() => setMega(!mega)}
              className={`flex min-h-11 items-center gap-1 border-b-2 px-1 text-sm font-medium transition-colors hover:text-electric ${path.startsWith("/category") ? "border-electric text-white" : "border-transparent text-silver"}`}>
              Categories<ChevronDown className={`size-4 transition-transform ${mega ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            {mega && (
              <div id="mega-menu" className="absolute inset-x-0 top-full border-y border-carbon bg-graphite shadow-2xl">
                <div className="wrap grid grid-cols-4 gap-8 py-8">
                  {categories.map((c) => (
                    <div key={c.slug}>
                      <Link href={`/category/${c.slug}`} onClick={() => setMega(false)} className="font-heading text-lg font-bold text-white hover:text-electric">{c.name}</Link>
                      <ul className="mt-2">{c.children.map((s) => (
                        <li key={s.slug}><Link href={`/category/${s.slug}`} onClick={() => setMega(false)} className="block py-1.5 text-sm hover:text-electric">{s.name}</Link></li>
                      ))}</ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          {item("/new-arrivals", "New Arrivals")}
          {item("/gallery", "Gallery")}
          {item("/about", "About Us")}
          {item("/contact", "Contact Us")}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <button type="button" onClick={() => { setSearch(!search); setMenu(false); }} aria-expanded={search} aria-label="Search products" className="btn btn-quiet size-11 !p-0">
            {search ? <X className="size-5" /> : <Search className="size-5" />}
          </button>
          <ContactButton className="btn btn-primary hidden sm:inline-flex" />
          <button type="button" onClick={() => { setMenu(!menu); setSearch(false); }} aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? "Close menu" : "Open menu"} className="btn btn-quiet size-11 !p-0 lg:hidden">
            {menu ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {search && (
        <form role="search" className="border-t border-carbon bg-graphite" action="/products"
          onSubmit={(e) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get("q")).trim(); setSearch(false); router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products"); }}>
          <div className="wrap flex gap-2 py-4">
            <label htmlFor="site-search" className="sr-only">Search products</label>
            <input id="site-search" name="q" type="search" autoFocus maxLength={100} placeholder="Product, car model or SKU" className="field" />
            <button className="btn btn-primary">Search</button>
          </div>
        </form>
      )}

      {menu && (
        <nav id="mobile-menu" aria-label="Mobile" className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-carbon bg-midnight lg:hidden">
          <div className="wrap flex flex-col pt-2 pb-24">
            {[["/", "Home"], ["/products", "All Products"]].map(([h, l]) => <MobileLink key={h} href={h} label={l} active={active(h)} close={() => setMenu(false)} />)}
            {categories.map((c) => (
              <details key={c.slug} className="group border-b border-carbon">
                <summary className="flex min-h-13 list-none items-center justify-between font-heading text-xl font-semibold text-white [&::-webkit-details-marker]:hidden">
                  {c.name}<ChevronDown className="size-5 text-silver transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="pb-3 pl-4">
                  <Link href={`/category/${c.slug}`} onClick={() => setMenu(false)} className="flex min-h-11 items-center font-medium text-electric">All {c.name}</Link>
                  {c.children.map((s) => <Link key={s.slug} href={`/category/${s.slug}`} onClick={() => setMenu(false)} className="flex min-h-11 items-center">{s.name}</Link>)}
                </div>
              </details>
            ))}
            {[["/new-arrivals", "New Arrivals"], ["/gallery", "Gallery"], ["/about", "About Us"], ["/contact", "Contact Us"]].map(([h, l]) => <MobileLink key={h} href={h} label={l} active={active(h)} close={() => setMenu(false)} />)}
            <ContactButton className="btn btn-primary mt-6 min-h-13 text-base" />
          </div>
        </nav>
      )}
    </header>
  );
}

function MobileLink({ href, label, active, close }: { href: string; label: string; active: boolean; close: () => void }) {
  return <Link href={href} onClick={close} aria-current={active ? "page" : undefined} className={`flex min-h-13 items-center border-b border-carbon font-heading text-xl font-semibold ${active ? "text-electric" : "text-white"}`}>{label}</Link>;
}
