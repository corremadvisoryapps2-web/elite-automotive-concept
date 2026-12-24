import type { Section } from "@/lib/types";
import { ContactOptions } from "./contact";

export function ContactBand({ section }: { section?: Section }) {
  if (!section) return null;
  return (
    <section aria-labelledby="contact-band" className="border-t border-carbon bg-linear-to-br from-metallic/55 via-graphite to-midnight">
      <div className="wrap section">
        <h2 id="contact-band" className="h-section max-w-2xl">{section.heading}</h2>
        <p className="mt-4 mb-8 max-w-2xl leading-relaxed whitespace-pre-line text-white">{section.body}</p>
        <ContactOptions layout="row" />
      </div>
    </section>
  );
}
