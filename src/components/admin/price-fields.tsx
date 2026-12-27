"use client";
import { useId, useState } from "react";
import { formatPrice, percentOff, priceAfter } from "@/lib/format";
import { Check } from "./ui";

type Value = { price: string; sale_price: string; show_price: boolean };
const digits = (s: string) => s.replace(/[^\d.]/g, "");

/** Actual price, discounted price and discount %. Changing one of the last two works out the other. */
export function PriceFields({ value: v, onChange }: { value: Value; onChange: (v: Value) => void }) {
  const id = useId();
  const [typed, setTyped] = useState<string | null>(null);   // the % exactly as typed, until another field changes
  const price = Number(v.price) || 0, sale = Number(v.sale_price) || 0, off = percentOff(price, sale);
  const field = (key: string, label: string, text: string, change: (s: string) => void, hint?: string, disabled?: boolean) => (
    <div>
      <label className="label" htmlFor={id + key}>{label}</label>
      <input id={id + key} className="field" inputMode="decimal" autoComplete="off" maxLength={11} value={text} disabled={disabled} aria-describedby={hint ? `${id}${key}-h` : undefined} onChange={(e) => change(digits(e.target.value))} />
      {hint && <p id={`${id}${key}-h`} className="hint">{hint}</p>}
    </div>
  );
  return (
    <div className="space-y-4">
      {field("price", "Actual price", v.price, (s) => { setTyped(null); onChange({ price: s, sale_price: s ? v.sale_price : "", show_price: s ? v.show_price || !v.price : false }); }, "In rupees. Leave empty for no price.")}
      <div className="grid grid-cols-2 gap-3">
        {field("sale", "Discounted price", v.sale_price, (s) => { setTyped(null); onChange({ ...v, sale_price: s }); }, undefined, !price)}
        {field("off", "Discount %", typed ?? (off ? String(off) : ""), (s) => { const n = Math.min(Number(s) || 0, 99); setTyped(s); onChange({ ...v, sale_price: n > 0 ? String(priceAfter(price, n)) : "" }); }, undefined, !price)}
      </div>
      {price > 0 && (sale >= price
        ? <p className="text-sm text-danger-text">The discounted price must be lower than the actual price.</p>
        : <p className="text-sm">{!v.show_price ? "Customers see “Contact Us for Pricing”." : sale ? <>Customers see <strong className="text-white">{formatPrice(sale)}</strong> <s>{formatPrice(price)}</s>{off > 0 && ` ${off}% OFF`}</> : <>Customers see <strong className="text-white">{formatPrice(price)}</strong></>}</p>)}
      <Check label="Show price on website" checked={v.show_price} onChange={(x) => onChange({ ...v, show_price: x })} />
    </div>
  );
}
