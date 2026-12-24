"use client";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useState, useSyncExternalStore } from "react";
import { track } from "@/lib/track";

const KEY = "eac-analytics-consent";
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const read = () => { try { return localStorage.getItem(KEY) ?? "ask"; } catch { return "no"; } };

export function VisitTracker() {
  useEffect(() => {
    try { if (sessionStorage.getItem("eac-visit")) return; sessionStorage.setItem("eac-visit", "1"); } catch { /* private mode */ }
    track({ type: "visit" });
  }, []);
  return null;
}
export function ProductViewTracker({ id }: { id: string }) {
  useEffect(() => track({ type: "view", product: id }), [id]);
  return null;
}

/** Google Analytics loads only when the owner has added an ID and the visitor has agreed. */
export function GoogleAnalytics({ id }: { id: string }) {
  const consent = useSyncExternalStore(subscribe, read, () => "wait");
  const [closed, setClosed] = useState(false);
  const choose = (v: "yes" | "no") => { try { localStorage.setItem(KEY, v); } catch { setClosed(true); } listeners.forEach((f) => f()); };
  if (consent === "yes") {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="lazyOnload" />
        <Script id="ga4" strategy="lazyOnload">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${id}');`}</Script>
      </>
    );
  }
  if (consent !== "ask" || closed) return null;
  return (
    <aside aria-label="Cookie choice" className="card fixed inset-x-4 bottom-4 z-40 p-4 text-sm sm:left-auto sm:w-96">
      <p>We would like to use Google Analytics cookies to see how the website is used. <Link href="/privacy-policy" className="text-electric underline underline-offset-4">Privacy Policy</Link></p>
      <div className="mt-3 flex gap-2">
        <button type="button" className="btn btn-primary flex-1" onClick={() => choose("yes")}>Accept</button>
        <button type="button" className="btn btn-outline flex-1" onClick={() => choose("no")}>Decline</button>
      </div>
    </aside>
  );
}
