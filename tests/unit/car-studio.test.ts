import { expect, test } from "vitest";
import { anglesFor, placeFor, viewsFor } from "@/lib/car-studio";

test("rear bumper parts are shown on the rear of the car", () => {
  expect(anglesFor("car-bumpers", "Rear Bumper Canards, Pair")).toEqual(["rear"]);
  expect(placeFor("car-bumpers", "Rear Bumper Canards, Pair")).toContain("corners of the rear bumper");
  expect(anglesFor("car-bumpers", "Sport Front Bumper")).toEqual(["front"]);
  expect(placeFor("car-bumpers", "Sport Front Bumper")).toBe("in place of the front bumper");
  expect(placeFor("splitters", "Rocket Splitter")).toContain("front bumper");
  expect(anglesFor("air-filters", "Cone Filter")).toEqual([]);
});

test("a customer gets every side of the car, best side first", () => {
  expect(viewsFor("splitters", "Rocket Splitter")).toEqual(["front", "side", "rear"]);
  expect(viewsFor("car-bumpers", "Rear Bumper Canards, Pair")).toEqual(["rear", "front", "side"]);
  expect(viewsFor("steering-wheels", "Sport Wheel")).toEqual(["inside"]);
  expect(viewsFor("air-filters", "Cone Filter")).toEqual([]);
});
