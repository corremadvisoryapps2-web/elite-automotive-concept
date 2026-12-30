"use client";
import { ArrowUp, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RichText } from "@/components/ui/rich-text";
import type { AskCard } from "@/lib/data";
import { emit } from "@/lib/track";
import { usePath } from "@/lib/use-path";
import { ContactButton } from "./contact";
import { McQueenCar } from "./mcqueen-car";
import { Price } from "./product-card";

type Message = { role: "user" | "assistant"; text: string; products?: AskCard[]; contact?: boolean; failed?: boolean };
const HELLO = "Hi, I'm McQueen, the AI assistant of Elite Automotive Concepts. I can help you choose imported car accessories like exhausts, spoilers, bumpers, lights and steering wheels, in English or Hindi. Which car do you have?";
const IDEAS = ["What is a valvetronic exhaust?", "Accessories for Volkswagen Polo", "How long do accessories take to arrive?", "Kya COD available hai?"];
const ON_PRODUCT = ["Will this fit my car?", "What comes in the box?", "Is there a warranty?", "Kitne din mein deliver hoga?"];

const GREETED = "eac-mcqueen";
/** The chat button in the corner and its window. The conversation stays on this device until the page is reloaded. */
export function AskMcQueen() {
  const path = usePath(), here = /^\/products\/([^/]+)$/.exec(path)?.[1];
  const [open, setOpen] = useState(false), [list, setList] = useState<Message[]>([]), [text, setText] = useState(""), [busy, setBusy] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null), input = useRef<HTMLTextAreaElement>(null), last = useRef<HTMLLIElement>(null);
  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => { const m = last.current; if (m?.parentElement) m.parentElement.scrollTop = m.offsetTop - 16; /* only the messages move, never the window or the page */ }, [list.length]);
  // On phones the homepage starts with two large buttons where this one sits, so it waits for the first scroll.
  const [top, setTop] = useState(true);
  useEffect(() => { const f = () => setTop(scrollY < innerHeight * 0.4); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [path]);
  // Says hello once per visit, after the page has settled. It never takes the focus or blocks the page: Google marks down phone pages that do.
  const [hello, setHello] = useState(false), [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) { setLastPath(path); setHello(false); }
  useEffect(() => {
    if (path.startsWith("/build-your-car")) return;   // the visitor is busy there, and the card would cover the parts
    const t = setTimeout(() => {
      try { if (sessionStorage.getItem(GREETED) || document.querySelector("dialog[open]")) return; sessionStorage.setItem(GREETED, "1"); } catch { return; }
      setHello(true);
    }, 2500);
    return () => clearTimeout(t);
  }, [path]);
  const start = () => { try { sessionStorage.setItem(GREETED, "1"); } catch { /* private mode */ } setHello(false); setOpen(true); emit("ask_open", { page: path }); };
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

  if (!open && hello) {
    return (
      <aside aria-label="Welcome from McQueen" className="mcq mcq-pop fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-3xl border border-[#1f6f92] bg-[#0a141c] shadow-[0_1.5rem_4rem_rgb(5_5_5/0.7)] sm:right-4 sm:left-auto sm:w-96 lg:right-6 lg:bottom-6">
        <div className="mcq-road relative flex items-end gap-3 overflow-hidden rounded-t-3xl px-5 pt-3 pb-2 max-sm:items-center sm:pt-5 sm:pb-3">
          <McQueenCar className="mcq-arrive w-28 shrink-0 sm:w-34" />
          <p className="pr-8 font-heading sm:pb-3 text-3xl leading-[0.95] font-bold text-white">Hi, I&apos;m McQueen!</p>
          <button type="button" onClick={() => setHello(false)} aria-label="Close welcome message" className="absolute top-2 right-2 grid size-11 place-items-center rounded-full text-white hover:bg-white/15"><X className="size-5" /></button>
        </div>
        <div className="p-4 sm:p-5 sm:pt-4">
          <p className="text-white">I can help you choose exhausts, spoilers, lights and more car accessories.</p>
          <div className="mt-4 flex flex-wrap gap-2 max-sm:hidden">{(here ? ON_PRODUCT : IDEAS).slice(0, 2).map((i) => <button key={i} type="button" onClick={() => { start(); ask(i); }} className="mcq-chip">{i}</button>)}</div>
          <button type="button" onClick={start} className="mcq-btn mt-3 min-h-12 sm:mt-4 w-full rounded-full font-semibold">Ask McQueen</button>
        </div>
      </aside>
    );
  }
  const small = path.startsWith("/build-your-car");   // only the small car there, so it covers less
  if (!open) {
    return (
      <button ref={launcher} type="button" onClick={start} className={`mcq fixed right-4 border-2 border-(--mcq) bg-[#0a141c] text-white transition-colors hover:bg-[#103247] bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-20 flex min-h-13 items-center gap-2 rounded-full py-1 pl-2 font-semibold shadow-[0_0.5rem_1.5rem_rgb(5_5_5/0.45)] lg:bottom-6 ${small ? "pr-2 lg:right-auto lg:left-6" : "pr-5 lg:right-6"} ${path === "/" && top ? "max-sm:hidden" : ""}`}>
        {/* Only the car on this page, so it covers less of the form. */}
        <McQueenCar className="w-14" /><span className={small ? "sr-only" : ""}>Ask McQueen</span>
      </button>
    );
  }
  return (
    <section role="dialog" aria-label="Ask McQueen" onKeyDown={(e) => { if (e.key === "Escape") close(); }}
      className="mcq mcq-pop fixed inset-0 z-40 flex h-dvh flex-col overflow-clip bg-[#070c11] sm:inset-auto sm:right-4 sm:bottom-4 sm:h-[min(42rem,calc(100dvh-6.5rem))] sm:w-104 sm:rounded-3xl sm:border sm:border-[#1f6f92] sm:shadow-[0_1.5rem_4rem_rgb(5_5_5/0.7)] lg:right-6 lg:bottom-6">
      <div className="mcq-road flex shrink-0 items-center justify-between gap-3 py-2 pr-2 pl-4">
        <div className="flex items-center gap-3.5"><McQueenCar className="mcq-arrive w-22" />
          <div><h2 className="font-heading text-3xl leading-none font-bold">Ask McQueen</h2><p className="mt-1 text-sm leading-tight text-white">Your car accessories AI</p></div></div>
        <button type="button" onClick={close} aria-label="Close chat" className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30"><X className="size-5" /></button>
      </div>

      <ol aria-live="polite" aria-label="Conversation" tabIndex={0} className="relative min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 text-[0.9375rem]">
        <li className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#14222d] p-3.5 text-white">{HELLO}</li>
        {!list.length && <li className="flex flex-wrap gap-2 pt-1">{(here ? ON_PRODUCT : IDEAS).map((i) => <button key={i} type="button" onClick={() => ask(i)} className="mcq-chip">{i}</button>)}</li>}
        {list.map((m, i) => (
          <li key={i} ref={i === list.length - 1 ? last : undefined} className={m.role === "user" ? "flex justify-end" : "space-y-3"}>
            {m.role === "user" ? <p className="mcq-btn max-w-[88%] rounded-2xl rounded-tr-sm p-3.5 break-words whitespace-pre-line"><span className="sr-only">You: </span>{m.text}</p> : (
              <>
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#14222d] p-3.5 break-words text-white"><span className="sr-only">McQueen: </span><RichText text={m.text} className="!space-y-2.5" /></div>
                {!!m.products?.length && (
                  <ul className="space-y-2">{m.products.map((p) => (
                    <li key={p.slug}><Link href={`/products/${p.slug}`} onClick={() => { if (innerWidth < 640) setOpen(false); }} className="group flex items-center gap-3 overflow-hidden rounded-2xl border border-[#25485c] bg-[#0a141c] pr-3 hover:border-(--mcq)">
                      {p.photo ? <img src={p.photo} alt="" loading="lazy" className="size-20 shrink-0 object-cover" /> : <span className="size-20 shrink-0 bg-carbon" />}
                      <span className="min-w-0 py-2"><span className="line-clamp-2 leading-snug font-medium text-white group-hover:text-(--mcq-hi)">{p.name}</span>{p.price !== null ? <Price price={Number(p.price)} sale={p.sale === null ? null : Number(p.sale)} /> : <span className="text-sm">Price on request</span>}</span>
                    </Link></li>
                  ))}</ul>
                )}
                {m.contact && <ContactButton className="min-h-12 w-full rounded-full border border-white font-semibold text-white hover:bg-white hover:text-midnight">Talk to Our Team</ContactButton>}
              </>
            )}
          </li>
        ))}
        {busy && <li className="flex w-fit items-center gap-1.5 rounded-2xl rounded-tl-sm bg-[#14222d] p-4"><span className="sr-only">McQueen is writing</span>{[0, 1, 2].map((d) => <span key={d} aria-hidden="true" className="size-2 animate-pulse rounded-full bg-(--mcq)" style={{ animationDelay: `${d * 160}ms` }} />)}</li>}
      </ol>

      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="border-t border-[#1b3442] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-end gap-2">
          <label htmlFor="ask-text" className="sr-only">Your question</label>
          <textarea ref={input} id="ask-text" rows={1} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} enterKeyHint="send" placeholder="Type your question"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(text); } }} className="field max-h-28 flex-1 resize-none !rounded-3xl !px-4 [field-sizing:content] focus:!border-(--mcq) focus:!outline-(--mcq)" />
          <button type="submit" disabled={busy || !text.trim()} aria-label="Send question" className="mcq-btn grid size-11 shrink-0 place-items-center rounded-full disabled:cursor-not-allowed disabled:opacity-50"><ArrowUp className="size-5" /></button>
        </div>
        <p className="mt-2 text-xs">Answers come from Google&apos;s AI and can be wrong. Confirm price and fit with our team. Please do not share personal details.</p>
      </form>
    </section>
  );
}
