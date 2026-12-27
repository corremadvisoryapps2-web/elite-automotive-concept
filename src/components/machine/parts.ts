/** The points on the car in "Explore the Machine". Each one opens real products from the listed categories. */
export type View = "front" | "side" | "rear";
export type Vec = [number, number, number];
export type Part = { key: string; name: string; text: string; categories: string[]; /** Page that shows all of them, when there are several. */ link?: string; view: View; /** Where the marker sits, in metres on the 3D car. */ at: Vec; /** Size of the area that lights up. Both sides light up together. */ glow: Vec };

export const PARTS: Part[] = [
  { key: "bumper", name: "Bumpers", view: "front", categories: ["car-bumpers", "full-car-body-kits"], link: "exterior-styling", at: [0.05, 0.5, 2.36], glow: [1.1, 0.24, 0.5], text: "Changes the whole face of the car. Choose a bumper on its own or a full body kit." },
  { key: "splitter", name: "Splitters", view: "front", categories: ["splitters"], at: [0.62, 0.14, 2.3], glow: [1.25, 0.16, 0.6], text: "A low edge under the bumper that makes the front look wider and closer to the road." },
  { key: "bonnet", name: "Bonnets", view: "front", categories: ["bonnets"], at: [-0.2, 0.78, 1.62], glow: [0.75, 0.3, 0.75], text: "The largest panel you see from the front, with vents and sharper lines." },
  { key: "lights", name: "Headlights and tail lights", view: "front", categories: ["headlights-and-tail-lights"], at: [0.86, 0.62, 1.98], glow: [0.5, 0.16, 0.4], text: "New lights change how the car looks by day and by night." },
  { key: "fog", name: "Fog lamps", view: "front", categories: ["fog-lamps"], at: [0.95, 0.36, 2.12], glow: [0.4, 0.16, 0.35], text: "Extra lamps low in the bumper, for rain and fog." },
  { key: "trims", name: "Mirror caps, grilles and trims", view: "side", categories: ["exterior-trims"], at: [1.16, 0.86, 0.5], glow: [0.32, 0.18, 0.3], text: "Small parts that finish the look, from mirror caps to grilles." },
  { key: "steering", name: "Steering wheels", view: "side", categories: ["steering-wheels", "bmw-steering-wheels"], link: "interior-accessories", at: [0.1, 0.84, 0.98], glow: [0.32, 0.26, 0.26], text: "The part you touch on every drive. Look for the grip, the stitching and the finish." },
  { key: "interior", name: "Interior accessories", view: "side", categories: ["gear-knobs", "gauges-and-pillar-pods", "seat-belt-pads", "interior-trims"], link: "interior-accessories", at: [0.7, 0.78, -0.3], glow: [0.7, 0.35, 0.4], text: "Gear knobs, gauges, belt pads and trims for the cabin." },
  { key: "skirts", name: "Side skirts", view: "side", categories: ["side-skirts"], at: [1.1, 0.2, 0.1], glow: [0.4, 0.14, 1.1], text: "They join the front and rear, so the car looks longer and lower." },
  { key: "tyres", name: "Tyre stickers", view: "side", categories: ["tyre-stickers"], at: [1.15, 0.4, -1.3], glow: [0.3, 0.42, 0.42], text: "Lettering for the side of the tyre." },
  { key: "spoiler", name: "Spoilers", view: "rear", categories: ["spoilers"], at: [0, 0.98, -1.72], glow: [1, 0.12, 0.35], text: "Gives the back of the car a strong finishing line, from small lip to big wing." },
  { key: "diffuser", name: "Rear diffusers", view: "rear", categories: ["rear-diffusers"], at: [-0.42, 0.2, -1.92], glow: [0.95, 0.16, 0.4], text: "Fins under the rear bumper that frame the exhaust." },
  { key: "exhaust", name: "Exhausts", view: "rear", categories: ["valvetronic-exhaust-systems", "dual-tip-exhausts", "single-tip-exhausts", "remote-controlled-exhaust-valve-kits"], link: "exhaust-and-performance", at: [0.42, 0.3, -1.95], glow: [0.32, 0.18, 0.35], text: "Tips change the look. Valvetronic systems let you change the sound with a remote." },
];

/** Camera angle around the car (degrees), its height angle, and the point it looks at. */
export const VIEWS: Record<View, { label: string; turn: number; tilt: number; look: Vec }> = {
  front: { label: "Front", turn: 32, tilt: 11, look: [0, 0.5, 0.3] },
  side: { label: "Side", turn: 84, tilt: 8, look: [0, 0.5, 0.24] },
  rear: { label: "Rear", turn: 212, tilt: 12, look: [0, 0.5, 0.1] },
};
export const PAINTS = [
  { key: "silver", name: "Silver", colour: "#aab2ba" }, { key: "blue", name: "Blue", colour: "#0a6f9e" },
  { key: "red", name: "Red", colour: "#a8161c" }, { key: "black", name: "Black", colour: "#15181c" },
];
