import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/** Bold and links only. Everything becomes React text, so pasted HTML or scripts are shown, never run. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    const bold = /^\*\*(.+)\*\*$/.exec(part);
    if (bold) return <strong key={i} className="font-semibold text-white">{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link && /^(\/(?!\/)|https:\/\/|mailto:|tel:)/.test(link[2])) {
      return <Link key={i} href={link[2]} className="text-electric underline underline-offset-4 hover:text-electric-hi">{link[1]}</Link>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Simple formatting: "## Heading", "- list item", **bold**, [link](https://…), blank line = new paragraph. */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className={`space-y-4 leading-relaxed ${className}`}>
      {blocks.map((block, i) => {
        const heading = /^(#{2,3}) (.+)$/.exec(block.split("\n")[0]);
        const rest = heading ? block.split("\n").slice(1).join("\n") : block;
        const lines = rest.split("\n").filter(Boolean);
        const isList = lines.length > 0 && lines.every((l) => /^[-•*] /.test(l));
        return (
          <Fragment key={i}>
            {heading && (heading[1] === "##"
              ? <h2 className="pt-4 font-heading text-2xl font-bold first:pt-0">{heading[2]}</h2>
              : <h3 className="pt-2 font-heading text-xl font-bold">{heading[2]}</h3>)}
            {isList ? (
              <ul className="list-disc space-y-1.5 pl-5 marker:text-electric">{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>
            ) : lines.length > 0 && (
              <p>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
