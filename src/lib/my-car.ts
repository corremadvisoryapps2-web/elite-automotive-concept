"use client";
import { useMemo, useSyncExternalStore } from "react";
import type { Car } from "./fit";

const KEY = "eac-my-car";
const raw = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };
const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 60) : "");
const parse = (s: string): Car | null => { try { const v = JSON.parse(s); return v && text(v.brand) && text(v.model) ? { brand: text(v.brand), brandName: text(v.brandName), model: text(v.model), modelName: text(v.modelName), variant: text(v.variant), year: Number(v.year) || null, fuel: text(v.fuel) } : null; } catch { return null; } };
const subscribe = (done: () => void) => { addEventListener(KEY, done); addEventListener("storage", done); return () => { removeEventListener(KEY, done); removeEventListener("storage", done); }; };

export function saveMyCar(car: Car | null) { try { if (car) localStorage.setItem(KEY, JSON.stringify(car)); else localStorage.removeItem(KEY); } catch { /* private mode */ } dispatchEvent(new Event(KEY)); }
/** The car the visitor chose, kept only on their own device. */
export function useMyCar(): Car | null { const s = useSyncExternalStore(subscribe, raw, () => ""); return useMemo(() => parse(s), [s]); }
