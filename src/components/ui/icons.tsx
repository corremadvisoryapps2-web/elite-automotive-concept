import { Banknote, CarFront, Globe, Headset, Info, Package, ShieldCheck, Sparkles, Star, Truck, Wrench, type LucideIcon } from "lucide-react";

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" />
    </svg>
  );
}
export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.94L2 22l5.2-1.5A9.94 9.94 0 1 0 12.04 2Zm0 1.8a8.13 8.13 0 1 1-4.2 15.1l-.3-.18-3.06.88.9-2.98-.2-.31A8.12 8.12 0 0 1 12.04 3.8ZM8.6 7.3c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.43 1.03 2.6c.13.17 1.76 2.8 4.33 3.82 2.14.84 2.57.67 3.04.63.46-.04 1.5-.61 1.7-1.2.21-.6.21-1.1.15-1.2-.06-.11-.23-.17-.48-.3-.25-.12-1.5-.74-1.72-.82-.23-.08-.4-.13-.57.13-.17.25-.65.81-.8.98-.14.17-.29.19-.54.06-.25-.12-1.06-.39-2.02-1.25a7.6 7.6 0 0 1-1.4-1.74c-.15-.25-.02-.39.1-.51.12-.11.26-.3.39-.44.12-.15.16-.25.25-.42.08-.17.04-.32-.02-.44-.06-.13-.56-1.38-.78-1.88-.2-.48-.41-.42-.56-.42Z" />
    </svg>
  );
}

/** Icons the owner can choose for trust indicators and feature cards. */
export const ICONS: Record<string, LucideIcon> = {
  package: Package, truck: Truck, banknote: Banknote, shield: ShieldCheck, globe: Globe, headset: Headset,
  info: Info, star: Star, wrench: Wrench, car: CarFront, sparkles: Sparkles,
};
export function ItemIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = ICONS[name ?? ""] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.75} />;
}
