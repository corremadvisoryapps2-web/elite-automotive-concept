import type { Section } from "@/lib/types";
import { ContactOptions } from "./contact";

export function ContactBand({ section }: { section?: Section }) {
  if (!section) return null;
  return (
    <section id="contact-band" aria-labelledby="contact-band-title" className="bg-metallic">
      <div className="wrap grid gap-10 py-20 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:py-28">
        <h2 id="contact-band-title" className="h-display">{section.heading}</h2>
        <div>
          {section.body && <p className="mb-6 text-lg leading-relaxed whitespace-pre-line text-white">{section.body}</p>}
          <ContactOptions layout="row" />
        </div>
      </div>
    </section>
  );
}
