import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import type { Build } from "@/lib/data";
import { ContactButton } from "./contact";

const SHARE = "Hello Elite Automotive Concepts, I would like to show my car in The Elite Garage.\n\nMy car (brand, model, year): \nParts fitted: \nMy first name: \n\nI will send my before and after photos here. You may show them on your website.";
export const ShareCarButton = ({ className }: { className?: string }) => <ContactButton ask={{ title: "Show us your car", intro: "Send your before and after photos on WhatsApp. We ask you before anything goes on the website.", message: SHARE }} className={className}>Show Us Your Car</ContactButton>;

/** The finished car. The "before" photo shows in a corner when there is one. */
export function BuildCard({ build: b, large, fill, heading: H = "h2" }: { build: Build; large?: boolean; /** As tall as the space it gets on wide screens. */ fill?: boolean; heading?: "h2" | "h3" }) {
  return (
    <article className={`group relative ${fill ? "lg:flex lg:min-h-0 lg:flex-1 lg:flex-col" : ""}`}>
      <div className={`relative overflow-hidden bg-graphite ${fill ? "aspect-4/3 lg:aspect-auto lg:min-h-0 lg:flex-1" : large ? "aspect-4/3 lg:aspect-16/9" : "aspect-4/3"}`}>
        <MediaImage media={b.after} alt={b.after.alt || `${b.car} after the upgrade`} sizes={large ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
        {b.before && <span className="absolute bottom-0 left-0 w-1/3 border-t-4 border-r-4 border-midnight"><MediaImage media={b.before} alt={b.before.alt || `${b.car} before the upgrade`} sizes="20vw" className="aspect-4/3 w-full object-cover" /><span className="absolute bottom-1.5 left-1.5 bg-midnight/85 px-2 py-0.5 text-xs font-semibold text-white">Before</span></span>}
      </div>
      <div className="flex items-end justify-between gap-4 pt-4"><div><H className={`font-heading leading-[0.95] font-bold uppercase ${large ? "text-4xl lg:text-5xl" : fill ? "text-3xl lg:text-2xl" : "text-3xl"}`}><Link href={`/garage/${b.slug}`} className="after:absolute after:inset-0 group-hover:text-electric">{b.title}</Link></H><p className="mt-2">{b.car}{b.owner_name && `, ${b.owner_name}`}</p></div><ArrowRight className="size-6 shrink-0 text-white transition-transform group-hover:translate-x-1.5" aria-hidden="true" /></div>
    </article>
  );
}
