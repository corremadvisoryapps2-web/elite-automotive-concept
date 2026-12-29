"use client";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { InstagramIcon } from "@/components/ui/icons";
import { usePath } from "@/lib/use-path";
import { ContactButton } from "./contact";
import { InstagramLink } from "./instagram-link";
import { WishlistLink } from "./save-button";
import { SearchBox } from "./search-box";

export type NavCategory = { name: string; slug: string; photo?: string | null; children: { name: string; slug: string }[] };
type Logo = { src: string; width: number; height: number };

export function LogoImage({ logo, name, className }: { logo: Logo; name: string; className: string }) {
   
  return <img src={logo.src} width={logo.width} height={logo.height} alt={name} className={`w-auto ${logo.src.includes("logo-clear") ? "" : "logo"} ${className}`} />;
}

export function Header({ categories, logo, name, finder, garage }: { categories: NavCategory[]; logo: Logo; name: string; /** The homepage has the car finder. */ finder?: boolean; /** There is at least one customer car. */ garage?: boolean }) {
  const path = usePath();
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const [search, setSearch] = useState(false);
  const [top, setTop] = useState(true);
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
    const onScroll = () => setTop(scrollY < 24);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [menu]);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const item = (href: string, label: string) => (
    <Link href={href} aria-current={active(href) ? "page" : undefined}
      className={`flex min-h-11 items-center border-b-2 px-1 text-sm font-medium whitespace-nowrap transition-colors hover:text-electric ${active(href) ? "border-racing text-white" : "border-transparent text-white"}`}>{label}</Link>
  );

  return (
    <header className={`sticky top-0 z-30 transition-colors duration-300 ${path === "/" && top && !menu && !mega && !search ? "bg-transparent" : "bg-midnight"}`}>
      <div className="mx-auto w-full max-w-[100rem] px-5 sm:px-8 flex h-18 items-center justify-between gap-2 sm:gap-4 lg:h-20">
        <Link href="/" className="shrink-0" aria-label={`${name}, home`}><LogoImage logo={logo} name="" className="h-12 max-w-52 object-contain max-[359px]:h-9 sm:h-14 xl:h-16" /></Link>

        <nav aria-label="Main" className="hidden items-center gap-2 lg:flex xl:gap-6 2xl:gap-9">
          {item("/products", "All Products")}
          <div ref={megaRef} className="static">
            <button type="button" aria-expanded={mega} aria-controls="mega-menu" onClick={() => setMega(!mega)}
              className={`flex min-h-11 items-center gap-1 border-b-2 px-1 text-sm font-medium transition-colors hover:text-electric ${path.startsWith("/category") ? "border-racing text-white" : "border-transparent text-white"}`}>
              Categories<ChevronDown className={`size-4 transition-transform ${mega ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            {mega && (
              <div id="mega-menu" className="absolute inset-x-0 top-full border-y border-carbon bg-graphite">
                <div className="wrap grid max-h-[calc(100dvh-7rem)] auto-cols-fr grid-flow-col gap-10 overflow-y-auto py-8">
                  {categories.map((c) => (
                    <div key={c.slug}>
                      {c.photo && <Link href={`/category/${c.slug}`} onClick={() => setMega(false)} tabIndex={-1} aria-hidden="true" className="mb-5 block aspect-video overflow-hidden bg-carbon"><img src={c.photo} alt="" className="size-full object-cover transition-transform duration-500 hover:scale-[1.03]" /></Link>}
                      <Link href={`/category/${c.slug}`} onClick={() => setMega(false)} className="font-heading text-2xl leading-none font-bold text-white uppercase hover:text-electric">{c.name}</Link>
                      <ul className="mt-2">{c.children.map((s) => (
                        <li key={s.slug}><Link href={`/category/${s.slug}`} onClick={() => setMega(false)} className="block py-1.5 text-sm hover:text-electric">{s.name}</Link></li>
                      ))}</ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          {finder && <Link href="/#find-your-fit" className="flex min-h-11 items-center border-b-2 border-transparent px-1 text-sm font-medium whitespace-nowrap text-white transition-colors hover:text-electric">Find Your Fit</Link>}
          {item("/collections", "Collections")}
          {item("/build-your-car", "Build Your Car")}
          <span className="hidden xl:contents">{garage ? item("/garage", "The Elite Garage") : item("/about", "About Us")}</span>
        </nav>

        <div className="flex items-center sm:gap-2">
          <InstagramLink label="Instagram" className="btn btn-quiet size-11 !p-0"><InstagramIcon className="size-5.5" /></InstagramLink>
          <button type="button" onClick={() => { setSearch(!search); setMenu(false); }} aria-expanded={search} aria-label="Search products" className="btn btn-quiet size-11 !p-0">
            {search ? <X className="size-5" /> : <Search className="size-5" />}
          </button>
          <WishlistLink className="btn btn-quiet size-11 !p-0" />
          <ContactButton className="btn btn-enquire ml-2 hidden whitespace-nowrap sm:inline-flex" />
          <button type="button" onClick={() => { setMenu(!menu); setSearch(false); }} aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? "Close menu" : "Open menu"} className="btn btn-quiet size-11 !p-0 lg:hidden">
            {menu ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {search && (
        <SearchBox categories={categories} close={() => setSearch(false)} />
      )}

      {menu && (
        <nav id="mobile-menu" aria-label="Mobile" className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-carbon bg-midnight lg:hidden">
          <div className="wrap flex flex-col pt-2 pb-24">
            {[["/", "Home"], ["/products", "All Products"], ["/build-your-car", "Build Your Car"], ["/collections", "Collections"], ...(finder ? [["/#find-your-fit", "Find Your Fit"]] : [])].map(([h, l]) => <MobileLink key={h} href={h} label={l} active={active(h)} close={() => setMenu(false)} />)}
            {categories.map((c) => (
              <details key={c.slug} className="group border-b border-carbon">
                <summary className="flex min-h-16 list-none items-center justify-between font-heading text-3xl font-bold text-white uppercase [&::-webkit-details-marker]:hidden">
                  {c.name}<ChevronDown className="size-5 text-silver transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="pb-3 pl-4">
                  <Link href={`/category/${c.slug}`} onClick={() => setMenu(false)} className="flex min-h-11 items-center font-medium text-electric">All {c.name}</Link>
                  {c.children.map((s) => <Link key={s.slug} href={`/category/${s.slug}`} onClick={() => setMenu(false)} className="flex min-h-11 items-center">{s.name}</Link>)}
                </div>
              </details>
            ))}
            {[["/new-arrivals", "New Arrivals"], ...(garage ? [["/garage", "The Elite Garage"]] : []), ["/cars", "Shop by Car"], ["/guides", "Guides"], ["/about", "About Us"], ["/contact", "Contact Us"]].map(([h, l]) => <MobileLink key={h} href={h} label={l} active={active(h)} close={() => setMenu(false)} />)}
            <ContactButton className="btn btn-primary mt-6 min-h-13 text-base" />
            <InstagramLink className="btn btn-outline mt-3 min-h-13 text-base"><InstagramIcon className="size-5" />Follow on Instagram</InstagramLink>
          </div>
        </nav>
      )}
    </header>
  );
}

function MobileLink({ href, label, active, close }: { href: string; label: string; active: boolean; close: () => void }) {
  return <Link href={href} onClick={close} aria-current={active ? "page" : undefined} className={`flex min-h-16 items-center border-b border-carbon font-heading text-3xl font-bold uppercase ${active ? "text-electric" : "text-white"}`}>{label}</Link>;
}
