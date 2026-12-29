/** "Build Your Car": the colours, the views, and where each kind of part goes. Used by the page and by the server. */
export const COLOURS = [
  { key: "white", name: "White", hex: "#f2f3f4" }, { key: "silver", name: "Silver", hex: "#b4bac0" }, { key: "grey", name: "Grey", hex: "#5b6269" }, { key: "black", name: "Black", hex: "#121417" },
  { key: "red", name: "Red", hex: "#b3141b" }, { key: "blue", name: "Blue", hex: "#1c4f9c" }, { key: "orange", name: "Orange", hex: "#e2621b" }, { key: "yellow", name: "Yellow", hex: "#f0c419" },
] as const;
export type Angle = "front" | "side" | "rear" | "inside";
export const ANGLES: Record<Angle, { label: string; view: string }> = {
  front: { label: "Front", view: "a three-quarter front view: the front and one side can be seen" },
  side: { label: "Side", view: "an exact side view, from bumper to bumper" },
  rear: { label: "Rear", view: "a three-quarter rear view: the back and one side can be seen, with the rear bumper and exhaust outlets clearly visible" },
  inside: { label: "Interior", view: "the interior, seen from between the front seats: the steering wheel, dashboard, gear lever and front seat belts can be seen" },
};
/** The order in which the car turns. */
export const TURN: Angle[] = ["front", "side", "rear"];

type Part = { key: string; name: string; categories: string[]; angles: Angle[]; /** Where it goes on the car, for the AI. */ place: string };
export const PARTS: Part[] = [
  { key: "exhaust", name: "Exhausts", categories: ["valvetronic-exhaust-systems", "dual-tip-exhausts", "single-tip-exhausts"], angles: ["rear"], place: "as the exhaust tips at the bottom of the rear bumper, in place of the existing exhaust outlet. Only the tips are visible from outside" },
  { key: "spoiler", name: "Spoilers", categories: ["spoilers"], angles: ["rear", "side"], place: "on the edge of the boot lid or at the top of the tailgate, wherever this type of spoiler sits on this body shape" },
  { key: "diffuser", name: "Rear diffusers", categories: ["rear-diffusers"], angles: ["rear"], place: "under the rear bumper" },
  { key: "bumper", name: "Bumpers", categories: ["car-bumpers"], angles: ["front"], place: "in place of the front bumper" },
  { key: "kit", name: "Body kits", categories: ["full-car-body-kits"], angles: ["front", "side", "rear"], place: "as a full body kit: the bumpers, side skirts and other panels of the kit that can be seen from this side" },
  { key: "splitter", name: "Splitters", categories: ["splitters"], angles: ["front"], place: "as a lip along the lower edge of the front bumper" },
  { key: "bonnet", name: "Bonnets", categories: ["bonnets"], angles: ["front"], place: "in place of the bonnet" },
  { key: "lights", name: "Headlights and tail lights", categories: ["headlights-and-tail-lights"], angles: ["front", "rear"], place: "in place of the existing lights, on both sides" },
  { key: "fog", name: "Fog lamps", categories: ["fog-lamps"], angles: ["front"], place: "in the fog lamp openings low in the front bumper, on both sides" },
  { key: "skirts", name: "Side skirts", categories: ["side-skirts"], angles: ["side", "front"], place: "along the bottom edge of the car between the front and rear wheels" },
  { key: "trims", name: "Mirror caps, grilles and trims", categories: ["exterior-trims"], angles: ["front", "side"], place: "where this trim belongs on the outside of the car" },
  { key: "tyres", name: "Tyre stickers", categories: ["tyre-stickers"], angles: ["side", "front"], place: "on the side walls of the tyres" },
  { key: "steering", name: "Steering wheels", categories: ["steering-wheels", "bmw-steering-wheels"], angles: ["inside"], place: "in place of the steering wheel" },
  { key: "gear", name: "Gear knobs", categories: ["gear-knobs"], angles: ["inside"], place: "in place of the gear knob" },
  { key: "seats", name: "Seat belt pads", categories: ["seat-belt-pads"], angles: ["inside"], place: "around the shoulder part of the front seat belt" },
];
export const partOf = (category: string) => PARTS.find((p) => p.categories.includes(category));

/** The views in which this product can be seen, best first. Lights and trims differ from one product to the next, so their name decides. */
export function anglesFor(category: string, name: string): Angle[] {
  const part = partOf(category);
  if (!part) return [];
  if (part.key === "lights") return /tail/i.test(name) ? ["rear"] : ["front"];
  if (part.key === "trims" && /mirror|louvre|window/i.test(name)) return ["side", "front"];
  if (part.key === "trims" && /grille|headlight|fog/i.test(name)) return ["front"];
  return part.angles;
}

/** Universal products suit every car. Others only the cars they are made for: a whole brand, or one model of it. */
export const fitsCar = (cars: string[], brand: string, model: string) => !cars.length || cars.includes(brand) || cars.includes(`${brand} ${model}`);

const LOOK = "Photorealistic, dark studio with soft light from above and a dark floor. The whole car fits in the picture with space around it. Plain number plate without letters. No people, no text, no watermark.";
export const carPrompt = (car: string, colour: string, angle: Angle, matching: boolean) => angle === "inside"
  ? `Make a photorealistic picture of the inside of a standard ${car}, latest version sold in India, right-hand drive. Show ${ANGLES.inside.view}. No people, no text, no watermark.`
  : `Make a picture of a standard ${car}, latest version sold in India, in ${colour}. Show ${ANGLES[angle].view}. Factory condition, no modifications. ${LOOK}${matching ? " The picture given shows the same car from the front. Keep the same car, paint, wheels, light and studio, and only change the camera position." : ""}`;
export const fitPrompt = (car: string, angle: Angle, product: string, category: string, place: string) => `The first picture shows ${angle === "inside" ? "the inside of a " : "a "}${car}. The other pictures show a car accessory: "${product}" (${category}).
Edit the first picture so that this accessory is fitted ${place}.
Copy the shape, colour, material and finish of the accessory from its own pictures. Ignore everything else in those pictures: other cars, hands, packaging, text and watermarks.
Keep everything else in the first picture exactly as it is: the same car, paint, wheels, background, light, camera angle and framing. Fit the accessory at a realistic size, with the right perspective, shadows and reflections. Do not add text or logos.`;
