import { ArrowUpRight, MapPin } from "lucide-react";
import { directionsUrl, mapEmbedUrl } from "@/lib/contact";
import type { Settings } from "@/lib/types";

/** The business address beside a Google map. Shows nothing until an address is saved in the admin panel. */
export function LocationMap({ settings: s }: { settings: Settings }) {
  if (!s.address) return null;
  return (
    <section id="location" aria-labelledby="location-title" className="border-b border-carbon bg-graphite lg:grid lg:grid-cols-[1fr_1.6fr]">
      <div className="px-5 py-12 sm:px-8 lg:flex lg:flex-col lg:justify-center lg:py-24 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        <h2 id="location-title" className="h-display lg:!text-[clamp(3rem,4.6vw,4.5rem)]">Find us here</h2>
        <address className="mt-6 flex gap-3 text-lg leading-relaxed text-white not-italic"><MapPin className="mt-1 size-6 shrink-0 text-electric" aria-hidden="true" /><span className="whitespace-pre-line">{s.address}</span></address>
        {s.business_hours && <p className="mt-4 whitespace-pre-line">{s.business_hours}</p>}
        <a href={directionsUrl(s)} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-8 min-h-14 w-full px-8 text-base sm:w-auto sm:self-start">Get Directions<ArrowUpRight className="size-5" aria-hidden="true" /></a>
      </div>
      <iframe src={mapEmbedUrl(s)} title={`Map showing ${s.company_name}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen className="block h-72 w-full sm:h-96 border-0 bg-carbon lg:h-full lg:min-h-[34rem]" />
    </section>
  );
}
