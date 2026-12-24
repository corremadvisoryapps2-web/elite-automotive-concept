import "server-only";
import type { Media, Section } from "./types";

/**
 * Previews use the live database, so the new homepage words and pictures are layered on here and visitors to the
 * live site see no change before approval. The migration 20261224000001 makes the same changes for real.
 * Delete this file, and its uses in data.ts, after launch.
 */
export const IS_PREVIEW = process.env.VERCEL_ENV === "preview";
/** Labelled stand-ins for photos and clips that do not exist yet. Never on the live site. */
export const SHOW_PLACEHOLDERS = IS_PREVIEW || process.env.SHOW_PLACEHOLDERS === "1";

const image = (path: string, widths: number[], width: number, height: number, alt: string) =>
  ({ id: path, kind: "image", path, widths, width, height, alt, title: "", poster_path: null, provider: null, external_id: null, external_url: null }) as unknown as Media;
const HERO = image("/catalogue/urus-hero", [960, 1600, 2560], 2560, 1440, "Orange Lamborghini Urus fitted with the black body kit");
const OVAL = image("/catalogue/hks-dual-tip-oval", [480, 900], 900, 900, "HKS branded dual exhaust tip with squared-oval outlets and burnt blue finish");

export const DRAFT_CATEGORY_MEDIA: Record<string, Media> = {
  "exterior-styling": image("/catalogue/urus-rear-dark", [480, 960, 1265], 1265, 1109, "Orange Lamborghini Urus fitted with the black body kit, rear view"),
  "exhaust-and-performance": image("/catalogue/hks-dual-tip-round", [480, 860], 860, 860, "HKS branded dual exhaust tip with round outlets and burnt blue finish"),
  "interior-accessories": image("/catalogue/pillar-gauge-pods-2", [480, 960], 960, 960, "Triple gauge pods showing illuminated RPM dials"),
  "universal-accessories": image("/catalogue/splitter-set-black-red", [480, 960, 1508], 1508, 1508, "Five-piece gloss black front splitter and side skirt set with red accents"),
};

const draft = (key: string, sort_order: number, x: Partial<Section>): Section => ({ page: "home", key, label: key, heading: "", body: "", items: [], cta_label: "", cta_href: "", cta2_label: "", cta2_href: "", media_id: null, media: null, is_visible: true, sort_order, updated_at: "", ...x });
const DRAFT: Record<string, Partial<Section>> = {
  hero: { heading: "BEYOND STOCK.\nBEYOND ORDINARY.", body: "Imported automotive accessories. Distinctive styling. Performance-inspired upgrades.", cta_label: "Explore the Collection", cta_href: "/products", cta2_label: "Contact Us", cta2_href: "#contact", media: HERO },
  collection: { heading: "The Upgrade Starts Here.", body: "" },
  spotlight: {},
  featured: { heading: "Parts With Presence.", body: "" },
  transform: { heading: "Same Car. New Character.", body: "Drag across the photo to see the difference." },
  sound: { heading: "Sound. Style. Character.", body: "", media: OVAL },
  finder: { heading: "Find Your Fit.", body: "" },
  gallery: { heading: "Built by Enthusiasts.", body: "" },
  arrivals: { heading: "Just Landed.", body: "", cta_label: "All New Arrivals", cta_href: "/new-arrivals" },
  reviews: { heading: "Built on Trust.", body: "", items: [{ title: "5.0", text: "63 reviews on Google, December 2026" }], cta_label: "Read Them on Google", cta_href: "https://maps.app.goo.gl/6kz9Uz4sz17JQvLS8" },
  contact: { heading: "Let's Build Your Next Upgrade.", body: "Tell us your car and what you have in mind." },
};
export const withDraft = (rows: Record<string, Section>): Record<string, Section> => {
  const out = { ...rows };
  Object.entries(DRAFT).forEach(([key, x], i) => { out[key] = { ...(rows[key] ?? draft(key, i, {})), ...x }; });
  return out;
};
