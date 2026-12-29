"use client";
import { ArrowDown, ArrowUp, CircleAlert, CircleCheck, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import type { ActionState } from "@/lib/types";

type Result = NonNullable<ActionState>;
const ToastCtx = createContext<(r: Result) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(Result & { key: number }) | null>(null);
  const show = useCallback((r: Result) => { if (r.message) setToast({ ...r, key: Date.now() }); }, []);
  useEffect(() => {
    if (!toast?.ok) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <ToastCtx value={show}>
      {children}
      <div aria-live="polite" className="fixed right-4 bottom-36 left-4 z-50 sm:bottom-20 sm:left-auto sm:w-96">
        {toast && (
          <div key={toast.key} role={toast.ok ? "status" : "alert"} className={`card flex items-start gap-3 border-l-4 p-4 text-sm text-white shadow-2xl ${toast.ok ? "border-l-in-stock" : "border-l-out-stock"}`}>
            {toast.ok ? <CircleCheck className="size-5 shrink-0 text-in-stock" aria-hidden="true" /> : <CircleAlert className="size-5 shrink-0 text-out-stock" aria-hidden="true" />}
            <p className="flex-1 leading-relaxed">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} aria-label="Dismiss message" className="-m-2 p-2"><X className="size-4" /></button>
          </div>
        )}
      </div>
    </ToastCtx>
  );
}

/** Runs a server action, reports the result and refreshes the page data. */
export function useAction() {
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  const act = useCallback((work: () => Promise<Result>, onDone?: (r: Result) => void) => start(async () => {
    let r: Result;
    try { r = await work(); } catch { r = { ok: false, message: "No connection. Please check your internet and try again." }; }
    toast(r);
    if (r.ok) router.refresh();
    onDone?.(r);
  }), [toast, router]);
  return { act, pending };
}

export function ActionButton({ action, confirm, confirmLabel = "Delete", children, className = "btn btn-outline", label, onDone, disabled }: { action: () => Promise<Result>; confirm?: string; confirmLabel?: string; children: ReactNode; className?: string; label?: string; onDone?: (r: Result) => void; disabled?: boolean }) {
  const { act, pending } = useAction();
  const [ask, setAsk] = useState(false);
  const go = () => { setAsk(false); act(action, onDone); };
  return (
    <>
      <button type="button" aria-label={label} title={label} disabled={pending || disabled} className={className} onClick={() => (confirm ? setAsk(true) : go())}>{children}</button>
      {confirm && (
        <Modal open={ask} onClose={() => setAsk(false)} title="Are you sure?">
          <p className="leading-relaxed">{confirm}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3"><button type="button" className="btn btn-outline" onClick={() => setAsk(false)}>Cancel</button><button type="button" className="btn btn-danger" onClick={go}>{confirmLabel}</button></div>
        </Modal>
      )}
    </>
  );
}

/** Form that keeps what you typed if something goes wrong. */
export function ActionForm({ action, children, className, submit = "Save", onDone, resetOnDone }: { action: (s: ActionState, f: FormData) => Promise<Result>; children: ReactNode; className?: string; submit?: string; onDone?: (r: Result) => void; resetOnDone?: boolean }) {
  const { act, pending } = useAction();
  const ref = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  return (
    <form ref={ref} className={className} onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      setError("");
      act(() => action(null, data), (r) => { if (!r.ok) setError(r.message); else if (resetOnDone) ref.current?.reset(); onDone?.(r); });
    }}>
      {children}
      {error && <p role="alert" className="text-sm text-danger-text">{error}</p>}
      <div><button disabled={pending} className="btn btn-primary">{pending ? "Saving…" : submit}</button></div>
    </form>
  );
}

export function MoveButtons({ index, count, onMove, name }: { index: number; count: number; onMove: (to: number) => void; name: string }) {
  return (
    <span className="inline-flex shrink-0">
      <button type="button" disabled={index === 0} onClick={() => onMove(index - 1)} aria-label={`Move ${name} earlier`} className="btn btn-quiet size-10 min-h-10 !p-0 disabled:opacity-25"><ArrowUp className="size-4" /></button>
      <button type="button" disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label={`Move ${name} later`} className="btn btn-quiet size-10 min-h-10 !p-0 disabled:opacity-25"><ArrowDown className="size-4" /></button>
    </span>
  );
}
export function moved<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function Check({ name, label, hint, defaultChecked, checked, onChange, value }: { name?: string; label: ReactNode; hint?: string; defaultChecked?: boolean; checked?: boolean; onChange?: (v: boolean) => void; value?: string }) {
  return (
    <label className="flex items-start gap-3 py-1.5"><input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} checked={checked} onChange={onChange && ((e) => onChange(e.target.checked))} className="mt-0.5 size-5 shrink-0 accent-electric" /><span><span className="font-medium text-white">{label}</span>{hint && <span className="block text-sm">{hint}</span>}</span></label>
  );
}
export function Text({ label, name, hint, rows, ...rest }: { label: string; name: string; hint?: string; rows?: number } & Omit<React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name">) {
  const id = `${rest.id ?? "t"}-${name}`;
  const common = { ...rest, id, name, className: "field", "aria-describedby": hint ? `${id}-hint` : undefined };
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {rows ? <textarea rows={rows} {...common} /> : <input {...common} />}
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
    </div>
  );
}
