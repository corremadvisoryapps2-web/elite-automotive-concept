"use client";
import { ArrowUp, Gauge, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RichText } from "@/components/ui/rich-text";
import type { AskCard } from "@/lib/data";
import { emit } from "@/lib/track";
import { usePath } from "@/lib/use-path";
import { ContactButton } from "./contact";
import { Price } from "./product-card";

type Message = { role: "user" | "assistant"; text: string; products?: AskCard[]; contact?: boolean; failed?: boolean };
const HELLO = "Hi, I'm McQueen, the AI assistant of Elite Automotive Concepts. Ask me anything about car accessories, in English or Hindi. Which car do you drive?";
const IDEAS = ["What is a valvetronic exhaust?", "Show me parts for the Volkswagen Polo", "How long does delivery take?", "Kya COD available hai?"];
const ON_PRODUCT = ["Will this fit my car?", "What comes in the box?", "Is there a warranty?", "Kitne din mein deliver hoga?"];

/** The chat button in the corner and its window. The conversation stays on this device until the page is reloaded. */
export function AskMcQueen() {
  const path = usePath(), here = /^\/products\/([^/]+)$/.exec(path)?.[1];
  const [open, setOpen] = useState(false), [list, setList] = useState<Message[]>([]), [text, setText] = useState(""), [busy, setBusy] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null), input = useRef<HTMLTextAreaElement>(null), last = useRef<HTMLLIElement>(null);
  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => { last.current?.scrollIntoView({ block: "start" }); }, [list.length]);
  // On phones the homepage starts with two large buttons where this one sits, so it waits for the first scroll.
  const [top, setTop] = useState(true);
  useEffect(() => { const f = () => setTop(scrollY < innerHeight * 0.4); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [path]);
  const close = () => { setOpen(false); requestAnimationFrame(() => launcher.current?.focus()); };

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const next: Message[] = [...list.filter((m) => !m.failed), { role: "user", text: q }];
    setList(next); setText(""); setBusy(true); emit("ask_question", { page: path });
    let reply: Message;
    try {
      const turns = next.slice(-9).map(({ role, text }) => ({ role, text }));
      const res = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ turns, here }), signal: AbortSignal.timeout(35_000) });
      const data = await res.json();
      reply = res.ok ? { role: "assistant", text: data.answer, products: data.products, contact: data.contact } : { role: "assistant", text: data.message, contact: true, failed: true };
    } catch { reply = { role: "assistant", text: "McQueen could not answer this time. Please check your internet connection and try again, or talk to our team.", contact: true, failed: true }; }
    setList([...next, reply]); setBusy(false);
  }

  if (!open) {
    return (
      <button ref={launcher} type="button" onClick={() => { setOpen(true); emit("ask_open", { page: path }); }} className={`btn btn-primary fixed right-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-20 min-h-13 !px-4 text-base shadow-[0_0.5rem_1.5rem_rgb(5_5_5/0.45)] lg:right-6 lg:bottom-6 ${path === "/" && top ? "max-sm:hidden" : ""}`}>
        <Gauge className="size-5.5" aria-hidden="true" />Ask McQueen
      </button>
    );
  }
  return (
    <section role="dialog" aria-label="Ask McQueen" onKeyDown={(e) => { if (e.key === "Escape") close(); }}
      className="fixed inset-0 z-40 flex h-dvh flex-col bg-midnight sm:inset-auto sm:right-4 sm:bottom-4 sm:h-[min(42rem,calc(100dvh-6.5rem))] sm:w-104 sm:border sm:border-carbon sm:shadow-[0_1.5rem_4rem_rgb(5_5_5/0.6)] lg:right-6 lg:bottom-6">
      <header className="flex items-center justify-between gap-3 border-b border-carbon bg-graphite py-2.5 pr-2 pl-4">
        <div className="flex items-center gap-3"><span className="grid size-10 place-items-center bg-electric text-midnight"><Gauge className="size-6" aria-hidden="true" /></span>
          <div><h2 className="font-heading text-2xl leading-none font-bold uppercase">Ask McQueen</h2><p className="mt-1 text-sm leading-none">AI assistant for car accessories</p></div></div>
        <button type="button" onClick={close} aria-label="Close chat" className="btn btn-quiet size-11 !p-0"><X className="size-5" /></button>
      </header>

      <ol aria-live="polite" aria-label="Conversation" tabIndex={0} className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 text-[0.9375rem]">
        <li className="max-w-[88%] bg-graphite p-3.5 text-white">{HELLO}</li>
        {!list.length && <li className="flex flex-wrap gap-2 pt-1">{(here ? ON_PRODUCT : IDEAS).map((i) => <button key={i} type="button" onClick={() => ask(i)} className="btn btn-outline !px-3.5 text-left">{i}</button>)}</li>}
        {list.map((m, i) => (
          <li key={i} ref={i === list.length - 1 ? last : undefined} className={m.role === "user" ? "flex justify-end" : "space-y-3"}>
            {m.role === "user" ? <p className="max-w-[88%] bg-electric p-3.5 break-words whitespace-pre-line text-midnight"><span className="sr-only">You: </span>{m.text}</p> : (
              <>
                <div className="max-w-[88%] bg-graphite p-3.5 break-words text-white"><span className="sr-only">McQueen: </span><RichText text={m.text} className="!space-y-2.5" /></div>
                {!!m.products?.length && (
                  <ul className="space-y-2">{m.products.map((p) => (
                    <li key={p.slug}><Link href={`/products/${p.slug}`} onClick={() => { if (innerWidth < 640) setOpen(false); }} className="group flex items-center gap-3 border border-carbon bg-graphite pr-3 hover:border-electric">
                      {p.photo ? <img src={p.photo} alt="" loading="lazy" className="size-20 shrink-0 object-cover" /> : <span className="size-20 shrink-0 bg-carbon" />}
                      <span className="min-w-0 py-2"><span className="line-clamp-2 leading-snug font-medium text-white group-hover:text-electric">{p.name}</span>{p.price !== null ? <Price price={Number(p.price)} sale={p.sale === null ? null : Number(p.sale)} /> : <span className="text-sm">Price on request</span>}</span>
                    </Link></li>
                  ))}</ul>
                )}
                {m.contact && <ContactButton className="btn btn-enquire w-full">Talk to Our Team</ContactButton>}
              </>
            )}
          </li>
        ))}
        {busy && <li className="flex w-fit items-center gap-1.5 bg-graphite p-4"><span className="sr-only">McQueen is writing</span>{[0, 1, 2].map((d) => <span key={d} aria-hidden="true" className="size-2 animate-pulse rounded-full bg-electric" style={{ animationDelay: `${d * 160}ms` }} />)}</li>}
      </ol>

      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="border-t border-carbon p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-end gap-2">
          <label htmlFor="ask-text" className="sr-only">Your question</label>
          <textarea ref={input} id="ask-text" rows={1} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} enterKeyHint="send" placeholder="Type your question"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(text); } }} className="field max-h-28 flex-1 resize-none [field-sizing:content]" />
          <button type="submit" disabled={busy || !text.trim()} aria-label="Send question" className="btn btn-primary size-11 shrink-0 !p-0"><ArrowUp className="size-5" /></button>
        </div>
        <p className="mt-2 text-xs">Answers come from Google&apos;s AI and can be wrong. Confirm price and fit with our team. Please do not share personal details.</p>
      </form>
    </section>
  );
}
