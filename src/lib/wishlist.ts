"use client";
import { useMemo, useSyncExternalStore } from "react";

const KEY = "eac-wishlist", MAX = 30, CHANGED = "eac-wishlist";
const UUID = /^[0-9a-f-]{36}$/;
/** Product ids, kept only on the visitor's own device. Names and prices are always read fresh from the website. */
const raw = () => { try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; } };
const parse = (text: string): string[] => { try { const v: unknown = JSON.parse(text); return Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && UUID.test(x)))].slice(0, MAX) : []; } catch { return []; } };
const write = (ids: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(ids.slice(0, MAX))); } catch { /* private mode */ } dispatchEvent(new Event(CHANGED)); };
const subscribe = (done: () => void) => { addEventListener(CHANGED, done); addEventListener("storage", done); return () => { removeEventListener(CHANGED, done); removeEventListener("storage", done); }; };

export function useWishlist() {
  const text = useSyncExternalStore(subscribe, raw, () => "[]");
  return useMemo(() => { const ids = parse(text); return { ids, toggle: (id: string) => write(ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]) }; }, [text]);
}
