/**
 * One place for the fitment and compliance facts of every product. A new product gets its panel from its category,
 * and the owner can replace each default in the admin panel. Defaults never claim an approval, a certificate or a test.
 */
export const ROAD_USE = {
  approved: { label: "Road-Use Approved", hint: "Only with written proof. The website refuses to save it without." },
  track_only: { label: "Motorsport & Track Use Only", hint: "Not for public roads." },
  not_verified: { label: "Road-Use Approval Not Verified", hint: "You do not hold an approval document." },
} as const;
export type RoadUse = keyof typeof ROAD_USE;

export type ComplianceInput = {
  name: string; is_universal: boolean; installation_info: string; warranty_info: string; road_use_note: string;
  road_use_status: string; road_use_evidence: string; intended_use: string; noise_emission_info: string; certifications: string; authenticity_info: string; country_of_origin: string;
};
type Kind = { /** Changes noise, emissions, lights or safety: the status is shown before the enquiry button. */ sensitive?: boolean; /** Needs a trained fitter. */ pro?: boolean; use: string; noise: string; road?: string; install?: string };

const NO_NOISE = "This part is not meant to change the noise or emissions of the car.";
const KINDS = {
  exhaust: { sensitive: true, pro: true, use: "An aftermarket exhaust part for enthusiasts who want control over the sound of their car.", noise: "It changes the sound of the car. We do not hold a noise or emission test report for it. A closed valve or a silencer insert makes a car quieter, but it is not proof that the car meets the limits. Keep the catalytic converter in place.", install: "Have it fitted by an exhaust professional." },
  tip: { use: "A finishing piece for the end of the tailpipe.", noise: "It fits after the silencer and does not replace it, so the sound hardly changes.", road: "We do not claim a road-use approval for this part. Keep your silencer in place, and make sure the tip is tight and does not stick out." },
  intake: { sensitive: true, pro: true, use: "An aftermarket intake part for enthusiasts.", noise: "It can make the intake sound easier to hear. We do not hold a noise or emission test report for it. Your car must still pass its PUC test.", install: "Professional installation is recommended." },
  lamp: { sensitive: true, pro: true, use: "A replacement or additional lamp for the car it is listed for.", noise: NO_NOISE, road: "We do not hold an approval document for this lamp. Red light must not show to the front of a car, and extra coloured or flashing lights are restricted. Have the colour, brightness and beam height checked before you drive.", install: "Have the wiring and beam height done by a professional." },
  steering: { sensitive: true, pro: true, use: "An interior upgrade for the car it is listed for. The steering wheel is a safety part.", noise: NO_NOISE, road: "We do not hold an approval document for this steering wheel. The horn, airbag and airbag warning light must work correctly after fitting.", install: "The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags." },
  body: { sensitive: true, pro: true, use: "Exterior styling for the car it is listed for.", noise: NO_NOISE, road: "We do not hold an approval document for this part. Large body changes can affect the details on your registration certificate, so ask your RTO first. Lamps and number plates must stay clear.", install: "Have it fitted and aligned by an experienced body shop." },
  styling: { use: "Exterior styling. It is not sold as a performance part.", noise: NO_NOISE, road: "We do not claim a road-use approval for this part. Fix it securely, avoid sharp edges, and keep lamps, sensors, mirrors and number plates clear." },
  interior: { use: "Interior styling and comfort.", noise: NO_NOISE, road: "We do not claim a road-use approval for this part. It must not get in the way of the controls, the airbags or the seat belt." },
} satisfies Record<string, Kind>;

const BY_CATEGORY: Record<string, keyof typeof KINDS> = {
  "valvetronic-exhaust-systems": "exhaust", "remote-controlled-exhaust-valve-kits": "exhaust", "valvetronic-exhaust-valve-kits": "exhaust", "exhaust-and-performance": "exhaust",
  "dual-tip-exhausts": "tip", "single-tip-exhausts": "tip", "air-filters": "intake", "headlights-and-tail-lights": "lamp", "fog-lamps": "lamp",
  "steering-wheels": "steering", "bmw-steering-wheels": "steering", "full-car-body-kits": "body", "car-bumpers": "body", bonnets: "body",
  "gear-knobs": "interior", "seat-belt-pads": "interior", "interior-trims": "interior", "gauges-and-pillar-pods": "interior", "interior-accessories": "interior",
};
export const kindOf = (category: string, name: string): Kind => {
  const key = BY_CATEGORY[category] ?? "styling";
  return KINDS[key === "tip" && /muffler|silencer/i.test(name) ? "exhaust" : key];      // a full muffler sold next to the tips
};
export const hasValve = (category: string) => /valvetronic|exhaust-valve/.test(category);

/** The road-use status of a product. "Approved" counts only with written proof. */
export function roadUse(p: Pick<ComplianceInput, "name" | "road_use_status" | "road_use_evidence">, category: string): RoadUse | null {
  const saved = p.road_use_status in ROAD_USE ? (p.road_use_status as RoadUse) : null;
  return saved === "approved" && !p.road_use_evidence.trim() ? "not_verified" : saved ?? (kindOf(category, p.name).sensitive ? "not_verified" : null);
}

export type ComplianceRow = { label: string; text: string };
export function compliance(p: ComplianceInput, category: string, cars: string) {
  const kind = kindOf(category, p.name);
  const status = roadUse(p, category);
  const road = status === "approved" ? p.road_use_evidence
    : status === "track_only" ? "Sold for motorsport, track and private-ground use. Do not use it on public roads."
    : kind.road ?? "We do not hold a road-use approval document for this product. Whether you may use it on public roads depends on your car and on the noise, emission and vehicle rules. Ask your RTO before fitting.";
  const install = [p.installation_info, kind.pro && kind.install && !/professional|workshop|body shop|electrician/i.test(p.installation_info) ? kind.install : ""].filter(Boolean).join("\n\n");
  const rows: ComplianceRow[] = [
    { label: "Vehicle compatibility", text: p.is_universal ? `Universal fit${cars ? `, also listed for the ${cars}` : ""}. It can need trimming or an adapter. Confirm your car with our team before you order.` : cars ? `Listed for the ${cars}. Variants can differ, so confirm yours with our team before you order.` : "Share your car's brand, model, variant and year with our team to confirm the fit." },
    { label: "Intended use", text: p.intended_use || kind.use },
    { label: "Road-use approval", text: [road, p.road_use_note].filter(Boolean).join("\n\n") },
    { label: "Noise and emissions", text: p.noise_emission_info || kind.noise },
    { label: "Installation", text: install || "Ask our team about the fixing method for your car." },
    { label: "Warranty", text: p.warranty_info || "No separate warranty is stated for this product. We exchange a product that is defective or wrong. See our [Warranty Policy](/warranty-policy)." },
    { label: "Certifications", text: p.certifications || "We do not hold a certificate for this product at present." },
    ...(p.authenticity_info ? [{ label: "Authenticity", text: p.authenticity_info }] : []),
    ...(p.country_of_origin ? [{ label: "Country of origin", text: p.country_of_origin }] : []),
  ];
  /** One short line, shown at the enquiry button and in the contact window. Empty for simple styling and interior parts. */
  const notice = status === "approved" ? "" : status === "track_only" ? "For motorsport and track use only. Not for public roads."
    : status !== "not_verified" ? "" : hasValve(category) ? "Road-use approval is not verified. Closing the valve makes the car quieter, but it does not make the exhaust road legal." : "Road-use approval is not verified. Check the rules for your car before fitting.";
  return { status, pro: !!kind.pro, sensitive: !!kind.sensitive, rows, notice };
}
