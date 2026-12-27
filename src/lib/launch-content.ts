import type { Section, SectionItem } from "./types";

/** Homepage content of the redesign, as in migration 20261227000005. Used only by preview deployments,
 *  which read the live database before that migration has been approved. Delete this file after launch. */
const spotlight: SectionItem[] = [
  { title: "Urus Body Kit", product: "lamborghini-urus-carbon-look-body-kit", points: [
    { label: "Bonnet", photo: 1, x: 43, y: 38 }, { label: "Front lip", photo: 1, x: 27, y: 78 }, { label: "Wheel-arch trims", photo: 1, x: 71, y: 58 }, { label: "Side skirts", photo: 1, x: 84, y: 55 },
    { label: "Rear spoiler", photo: 2, x: 72, y: 38 }, { label: "Rear diffuser", photo: 2, x: 68, y: 82 }] },
  { title: "Steering Wheel", product: "bmw-m-style-carbon-steering-wheel", points: [
    { label: "Gloss carbon weave", photo: 1, x: 18, y: 19 }, { label: "Tri-colour centre stripe", photo: 1, x: 48, y: 11 }, { label: "Shift paddles", photo: 1, x: 19, y: 41 }, { label: "Perforated grips", photo: 1, x: 8, y: 60 }, { label: "Flat bottom", photo: 1, x: 49, y: 85 }] },
  { title: "Exhaust Tip", product: "akrapovic-dual-exhaust-tip-forged-carbon", points: [
    { label: "Matte black pipework", photo: 1, x: 48, y: 34 }, { label: "Forged carbon pattern sleeves", photo: 1, x: 35, y: 62 }, { label: "Akrapovič branding", photo: 1, x: 65, y: 87 }] },
];
export function withLaunchContent(sections: Record<string, Section>): Record<string, Section> {
  const s = { ...sections };
  if (!s.hero || s.machine) return sections;
  s.machine = { ...s.hero, key: "machine", heading: "Explore the Machine.", body: "Choose a part of the car to see what we have for it.", cta_label: "", cta_href: "", cta2_label: "", cta2_href: "", items: [], media: null, media_id: null };
  s.hero = { ...s.hero, cta2_label: "Find Your Fit", cta2_href: "#find-your-fit" };
  if (s.spotlight) s.spotlight = { ...s.spotlight, items: spotlight };
  if (s.sound) s.sound = { ...s.sound, heading: "Hear the Difference.", body: "Real cars, real sound. Turn up your volume." };
  if (s.finder) s.finder = { ...s.finder, body: "Contact our team to confirm compatibility with your vehicle.", cta_label: "Show Parts" };
  return s;
}
export const LAUNCH_SPOTLIGHT = spotlight;
