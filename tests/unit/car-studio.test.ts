import { expect, test } from "vitest";
import { anglesFor, placeFor } from "@/lib/car-studio";

test("rear bumper parts are shown on the rear of the car", () => {
  expect(anglesFor("car-bumpers", "Rear Bumper Canards, Pair")).toEqual(["rear"]);
  expect(placeFor("car-bumpers", "Rear Bumper Canards, Pair")).toContain("corners of the rear bumper");
  expect(anglesFor("car-bumpers", "Sport Front Bumper")).toEqual(["front"]);
  expect(placeFor("car-bumpers", "Sport Front Bumper")).toBe("in place of the front bumper");
  expect(placeFor("splitters", "Rocket Splitter")).toContain("front bumper");
  expect(anglesFor("air-filters", "Cone Filter")).toEqual([]);
});
