import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";
import { isHiddenPart, partOf, samplePhoto, shotsFor, TRY_PARTS } from "@/lib/try-on";
vi.mock("server-only", () => ({}));
const { cutOut } = await import("@/lib/cut-out");

describe("which photo a product needs", () => {
  it.each([
    ["headlights-and-tail-lights", "Mercedes Style Tail Lamps for Suzuki Swift", "back"], ["headlights-and-tail-lights", "Redline Headlamps for Volkswagen Polo", "front"],
    ["exterior-trims", "Batman Style Mirror Caps for Suzuki Swift", "left"], ["exterior-trims", "RS Style Grille for Suzuki Swift", "front"], ["exterior-trims", "Fog Lamp Covers for Volkswagen Virtus", "front"], ["exterior-trims", "Window Louvres for Volkswagen Polo", "left"],
    ["valvetronic-exhaust-systems", "Borla", "back"], ["seat-belt-pads", "Pads", "inside"],
  ])("%s: %s", (category, name, shot) => expect(shotsFor(category, name)[0]).toBe(shot));
  it("leaves out parts that cannot be seen on a car", () => expect(shotsFor("air-filters", "Filter")).toEqual([]));
  it("knows the sample photo and the hidden parts", () => {
    expect(samplePhoto(partOf("steering-wheels")!, "inside")).toBe("dash"); expect(samplePhoto(partOf("gear-knobs")!, "inside")).toBeNull();
    expect(isHiddenPart("remote-controlled-exhaust-valve-kits")).toBe(true); expect(TRY_PARTS.every((p) => p.shots.length && (!p.shots.includes("inside") || p.inside))).toBe(true);
  });
});

describe("cutting the car out", () => {
  const picture = (background: string) => sharp({ create: { width: 400, height: 300, channels: 3, background } }).composite([{ input: Buffer.from('<svg width="200" height="100"><ellipse cx="100" cy="50" rx="100" ry="50" fill="#c01818"/></svg>'), left: 100, top: 120 }]).png().toBuffer();
  it("removes the green and trims to the car", async () => {
    const out = sharp((await cutOut(await picture("#00ff00")))!), m = await out.metadata();
    expect(m.hasAlpha).toBe(true); expect(Math.abs(m.width - 200)).toBeLessThan(4); expect(Math.abs(m.height - 100)).toBeLessThan(4);
  });
  it("says so when the background is not green", async () => expect(await cutOut(await picture("#888888"))).toBeNull());
});
