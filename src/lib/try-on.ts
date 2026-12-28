/** "See It on Your Car": which photo each kind of part needs, and where the part goes. Used by the page and by the server. */
export type Shot = "front" | "back" | "left" | "right" | "inside";
export const SHOTS: Record<Shot, { label: string; guide: string }> = {
  front: { label: "Front", guide: "Stand in front of the car. Show the whole car, down to the road." },
  back: { label: "Back", guide: "Stand straight behind the car. Show the whole car, down to the road." },
  left: { label: "Left side", guide: "Stand beside the car. Show it from bumper to bumper." },
  right: { label: "Right side", guide: "Stand beside the car. Show it from bumper to bumper." },
  inside: { label: "Interior", guide: "Show the part of the cabin where this goes." },
};
export type TryPart = {
  key: string; name: string; categories: string[]; shots: Shot[];
  /** Where it goes on the car, for the AI. */ place: string;
  /** What to photograph inside the car, and which sample photo shows the same place. */ inside?: { guide: string; sample?: "dash" | "seats" };
};
const SIDES: Shot[] = ["left", "right"];
export const TRY_PARTS: TryPart[] = [
  { key: "exhaust", name: "Exhausts", categories: ["valvetronic-exhaust-systems", "dual-tip-exhausts", "single-tip-exhausts", "remote-controlled-exhaust-valve-kits"], shots: ["back"], place: "as the exhaust tips at the bottom of the rear bumper, in place of the existing exhaust outlet. Only the tips are visible from outside" },
  { key: "spoiler", name: "Spoilers", categories: ["spoilers"], shots: ["back", ...SIDES], place: "on the edge of the boot lid or at the top of the tailgate, wherever this type of spoiler sits on this body shape" },
  { key: "diffuser", name: "Rear diffusers", categories: ["rear-diffusers"], shots: ["back"], place: "under the rear bumper" },
  { key: "bumper", name: "Bumpers", categories: ["car-bumpers"], shots: ["front"], place: "in place of the front bumper" },
  { key: "kit", name: "Body kits", categories: ["full-car-body-kits"], shots: ["front", ...SIDES, "back"], place: "as a full body kit: the bumpers, side skirts and other panels of the kit that can be seen from this side" },
  { key: "splitter", name: "Splitters", categories: ["splitters"], shots: ["front"], place: "as a lip along the lower edge of the front bumper" },
  { key: "bonnet", name: "Bonnets", categories: ["bonnets"], shots: ["front"], place: "in place of the bonnet" },
  { key: "lights", name: "Headlights and tail lights", categories: ["headlights-and-tail-lights"], shots: ["front", "back"], place: "in place of the existing lights, on both sides" },
  { key: "fog", name: "Fog lamps", categories: ["fog-lamps"], shots: ["front"], place: "in the fog lamp openings low in the front bumper, on both sides" },
  { key: "skirts", name: "Side skirts", categories: ["side-skirts"], shots: SIDES, place: "along the bottom edge of the car between the front and rear wheels" },
  { key: "trims", name: "Mirror caps, grilles and trims", categories: ["exterior-trims"], shots: ["front", ...SIDES, "back"], place: "where this trim belongs on the outside of the car" },
  { key: "tyres", name: "Tyre stickers", categories: ["tyre-stickers"], shots: SIDES, place: "on the side walls of the tyres" },
  { key: "steering", name: "Steering wheels", categories: ["steering-wheels", "bmw-steering-wheels"], shots: ["inside"], place: "in place of the steering wheel", inside: { guide: "Sit in the back or the driver's seat. Show the whole steering wheel.", sample: "dash" } },
  { key: "seats", name: "Seat belt pads", categories: ["seat-belt-pads"], shots: ["inside"], place: "around the shoulder part of the seat belt. If no belt is visible, show the front seat belt with the pad on it", inside: { guide: "Show the front seat with its seat belt.", sample: "seats" } },
  { key: "gear", name: "Gear knobs", categories: ["gear-knobs"], shots: ["inside"], place: "in place of the gear knob", inside: { guide: "Show the gear lever from above, close up." } },
  { key: "gauges", name: "Gauges", categories: ["gauges-and-pillar-pods"], shots: ["inside"], place: "on the pillar between the windscreen and the driver's door", inside: { guide: "Show the pillar between the windscreen and the driver's door." } },
  { key: "badge", name: "Interior trims", categories: ["interior-trims"], shots: ["inside"], place: "on the steering wheel", inside: { guide: "Show the whole steering wheel.", sample: "dash" } },
];
export const partOf = (category: string) => TRY_PARTS.find((p) => p.categories.includes(category));
/** These sit out of sight under the car, so there is nothing to show. Their sound is what matters. */
export const isHiddenPart = (category: string) => category === "remote-controlled-exhaust-valve-kits";

/** The sides on which this product can be seen. Lights and trims differ from one product to the next, so their name decides. */
export function shotsFor(category: string, name: string): Shot[] {
  const part = partOf(category);
  if (!part) return [];
  if (part.key === "lights") return /tail/i.test(name) ? ["back"] : ["front"];
  if (part.key === "trims") {
    if (/mirror|louvre|window/i.test(name)) return SIDES;
    if (/grille|headlight|fog/i.test(name)) return ["front"];
    if (/logo|badge/i.test(name)) return ["front", "back"];
  }
  return part.shots;
}
export const samplePhoto = (part: TryPart, shot: Shot) => (shot === "inside" ? part.inside?.sample ?? null : shot);
