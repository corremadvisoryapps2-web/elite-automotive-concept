"use client";
import { ArrowUpRight, Info, Phone } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { instagramDmUrl, instagramProfileUrl, telUrl, whatsappUrl, type ContactAsk, type ContactInfo, type ContactProduct } from "@/lib/contact";
import { carName } from "@/lib/fit";
import { useMyCar } from "@/lib/my-car";
import { emit, track } from "@/lib/track";
import type { ContactChannel } from "@/lib/types";

const Ctx = createContext<{ info: ContactInfo; siteUrl: string; open: (p?: ContactProduct | null, ask?: ContactAsk) => void } | null>(null);
const useContact = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("ContactProvider is missing");
  return c;
};

export function ContactProvider({ info, siteUrl, children }: { info: ContactInfo; siteUrl: string; children: ReactNode }) {
  const [state, setState] = useState<{ product: ContactProduct | null; ask?: ContactAsk } | null>(null);
  const open = useCallback((p?: ContactProduct | null, ask?: ContactAsk) => { setState({ product: p ?? null, ask }); emit("enquire_open", { product: p?.slug, page: location.pathname }); }, []);
  const value = useMemo(() => ({ info, siteUrl, open }), [info, siteUrl, open]);
  const product = state?.product, ask = state?.ask;
  return (
    <Ctx value={value}>
      {children}
      <Modal open={!!state} onClose={() => setState(null)} title={ask ? ask.title : product?.outOfStock ? "Enquire about restock" : "Talk to our team"}>
        <p className="mb-5">{product ? <>Ask about <strong className="font-semibold text-white">{product.name}</strong>: price, availability, compatibility and delivery.</> : ask?.intro ?? "Choose how you would like to reach us."}</p>
        {product?.notice && <p className="mb-5 flex gap-3 border-l-2 border-electric bg-midnight px-4 py-3 text-sm leading-relaxed"><Info className="mt-0.5 size-4 shrink-0 text-electric" aria-hidden="true" />{product.notice}</p>}
        <ContactOptions product={product} message={ask?.message} />
      </Modal>
    </Ctx>
  );
}

export const useContactInfo = () => useContact().info;

/** Opens the popup with WhatsApp, Instagram and phone options. */
export function ContactButton({ product, ask, children = "Contact Us", className = "btn btn-primary" }: { product?: ContactProduct; ask?: ContactAsk; children?: ReactNode; className?: string }) {
  const { open } = useContact();
  return <button type="button" className={className} onClick={() => open(product, ask)}>{children}</button>;
}

/** Only channels the owner has set up are shown. */
export function ContactOptions({ product, message, layout = "stack" }: { product?: ContactProduct | null; message?: string; layout?: "stack" | "row" }) {
  const { info, siteUrl } = useContact(), car = useMyCar();
  const click = (channel: ContactChannel) => () => track({ type: "click", product: product?.id ?? null, channel, page: location.pathname });
  if (!info.whatsapp && !info.instagram && !info.phone) {
    return <p className="rounded border border-carbon bg-midnight p-4">Our contact details are being updated. Please check back shortly.</p>;
  }
  const row = layout === "row";
  const base = `btn min-h-13 text-base ${row ? "w-full sm:w-auto sm:px-7" : "w-full"}`;
  return (
    <div className={row ? "flex flex-col gap-3 sm:flex-row sm:flex-wrap" : "space-y-3"}>
      {info.whatsapp && (
        <a href={whatsappUrl(info.whatsapp, siteUrl, product, message, car ? carName(car) : "")} target="_blank" rel="noopener noreferrer" onClick={click("whatsapp")} aria-label="Chat With Us on WhatsApp" className={`${base} ${row ? "bg-[#fff] text-midnight hover:bg-midnight hover:text-[#fff]" : "bg-whatsapp text-midnight hover:brightness-110"}`}>
          <WhatsAppIcon className="size-5" />Chat With Us
        </a>
      )}
      {info.instagram && (
        <a href={instagramDmUrl(info.instagram)} target="_blank" rel="noopener noreferrer" onClick={click("instagram")} aria-label="DM Us on Instagram" className={`${base} ${row ? "btn-enquire" : "btn-outline"}`}>
          <InstagramIcon className="size-5" />DM Us
        </a>
      )}
      {info.phone && (
        <a href={telUrl(info.phone)} onClick={click("phone")} className={`${base} ${row ? "btn-enquire" : "btn-outline"}`}>
          <Phone className="size-5" aria-hidden="true" />Call Us
        </a>
      )}
      {info.instagram && !row && (
        <p className="pt-1 text-center text-sm">
          Instagram DM not opening?{" "}
          <a href={instagramProfileUrl(info.instagram)} target="_blank" rel="noopener noreferrer" onClick={click("instagram")} className="inline-flex items-center gap-0.5 text-electric underline underline-offset-4">Visit our profile<ArrowUpRight className="size-3.5" aria-hidden="true" /></a>
        </p>
      )}
    </div>
  );
}
