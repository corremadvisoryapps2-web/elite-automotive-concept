"use client";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/** Accessible popup built on the browser's own dialog: Escape closes it and focus stays inside. */
export function Modal({ open, onClose, title, children, className = "max-w-md" }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={(e) => e.target === ref.current && onClose()} onClick={(e) => e.target === ref.current && onClose()} aria-label={title}
      className={`card max-h-[92dvh] w-[calc(100%-2rem)] overflow-y-auto p-0 text-silver ${className}`}>
      {open && (
        <div className="p-5 sm:p-7">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="font-heading text-2xl leading-tight font-bold">{title}</h2>
            <button type="button" onClick={onClose} className="btn btn-quiet -mt-1.5 -mr-2 size-11 shrink-0 !p-0" aria-label="Close"><X className="size-5" /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
