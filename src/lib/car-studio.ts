/** AI pictures in "Build Your Car": the colours, the views, and where each kind of part goes. Used by the page and by the server. */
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
  if (part.key === "bumper" && /rear/i.test(name)) return ["rear"];
  return part.angles;
}
/** Where the product goes on the car, for the AI. Some products in "Bumpers" are add-ons for the rear corners. */
export const placeFor = (category: string, name: string) => { const part = partOf(category); return part?.key === "bumper" && /rear/i.test(name) ? (/canard|skirt/i.test(name) ? "on the lower left and right corners of the rear bumper, one piece on each side. Keep the bumper itself" : "in place of the rear bumper") : part?.place ?? ""; };

/** Universal products suit every car. Others only the cars they are made for: a whole brand, or one model of it. */
export const fitsCar = (cars: string[], brand: string, model: string) => !cars.length || cars.includes(brand) || cars.includes(`${brand} ${model}`);

/** The pictures a customer gets for one product, best first. A product inside the car is shown inside. Empty: it cannot be seen in a picture. */
export function viewsFor(category: string, name: string): Angle[] {
  const seen = anglesFor(category, name);
  if (!seen.length || seen.includes("inside")) return seen;
  return [...seen, ...(["front", "side", "rear"] as const).filter((a) => !seen.includes(a))];
}

/** Light grey: black parts and white cars can both be seen on it. */
const STUDIO = "Photorealistic studio photo on a plain, seamless light grey background (#C3C7CC), lit evenly, with a soft shadow under the car. The background is the same light grey up to every edge of the picture: no visible lamp, no wall line and no other object. The lower edge of the bumpers and the ground under them can be seen clearly. The whole car can be seen, in the middle, and fills most of the width. No people, no watermark.";
export const carPrompt = (car: { name: string; model: string; year?: number }, colour: string, angle: Angle, from: "camera" | "colour" | "front") => {
  const what = `standard ${car.year ? `${car.year} ` : ""}${car.name}${car.year ? ", exactly as it was sold in India in that year" : ", latest version sold in India"}`, plate = `The number plate is plain black and only says "${car.model.toUpperCase()}${car.year ? ` ${car.year}` : ""}".`;
  if (angle === "inside") return `Make a photorealistic picture of the inside of a ${what}, right-hand drive. Show ${ANGLES.inside.view}. No people, no text, no watermark.`;
  if (from === "colour") return `The picture shows a ${car.name}. Paint the body of this car ${colour}. Keep everything else exactly as it is: the same car, wheels, lights, trims, number plate, background, camera angle and framing.`;
  return `Make a picture of a ${what}, in ${colour}. Show ${ANGLES[angle].view}. Factory condition, no modifications. The shape, grille, lights and wheels must be right for this model and year. ${STUDIO} ${plate} ${from === "front"
    ? "The first picture shows this same car from the front: keep the same car, paint, wheels and light. The second picture shows a different car: copy only its camera position, direction and size in the picture, and nothing else, not its dark background."
    : "The picture given shows a different car: copy only its camera position, direction and size in the picture, and nothing else, not its dark background."}`;
};
export const fitPrompt = (car: string, angle: Angle, p: { name: string; category: string; place: string }) => `The first picture shows ${angle === "inside" ? "the inside of a " : "a "}${car}. The second picture shows a car accessory: "${p.name}" (${p.category}).
Edit the first picture so that this accessory is fitted on the car, ${p.place}.
Copy the shape, colour, material and finish of the accessory from its own picture. Ignore everything else in that picture: other cars, hands, packaging, text and watermarks.
Keep everything else in the first picture exactly as it is: the same car, paint, wheels, background, light, camera angle and framing. Fit the accessory at a realistic size, with the right perspective, shadows and reflections, so that its whole outline can be seen clearly. Do not add text or logos.`;
