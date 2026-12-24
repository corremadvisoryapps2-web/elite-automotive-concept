import Link from "next/link";
import type { ReactNode } from "react";

export function PageHead({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="font-heading text-3xl leading-tight font-bold sm:text-4xl">{title}</h1>{text && <p className="mt-1 max-w-2xl text-sm leading-relaxed">{text}</p>}</div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}
export function Panel({ title, text, children, className = "" }: { title?: string; text?: string; children: ReactNode; className?: string }) {
  return <section className={`card p-5 sm:p-6 ${className}`}>{title && <h2 className="font-heading text-xl font-bold">{title}</h2>}{text && <p className="mt-1 text-sm leading-relaxed">{text}</p>}<div className={title || text ? "mt-5" : ""}>{children}</div></section>;
}
export const Empty = ({ children }: { children: ReactNode }) => <p className="card p-8 text-center">{children}</p>;

export function Pager({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages <= 1) return null;
  return <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-3 text-sm">{page > 1 && <Link className="btn btn-outline" href={href(page - 1)}>Previous</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link className="btn btn-outline" href={href(page + 1)}>Next</Link>}</nav>;
}
