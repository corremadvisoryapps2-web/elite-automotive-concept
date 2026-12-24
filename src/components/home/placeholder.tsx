/** Stands in for photographs the owner has not added yet. Only ever drawn on preview builds, never on the live site. */
export function Placeholder({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col justify-end border border-dashed border-edge p-6 sm:p-8 ${className}`} style={{ background: "repeating-linear-gradient(118deg, #14181d 0 22px, #101317 22px 44px)" }}>
      <p className="text-sm font-semibold text-limited">Placeholder. Not shown on the live site.</p>
      <p className="mt-2 font-heading text-3xl leading-none font-bold text-white uppercase">{title}</p>
      <p className="mt-2 max-w-md text-sm leading-relaxed">{children}</p>
    </div>
  );
}
