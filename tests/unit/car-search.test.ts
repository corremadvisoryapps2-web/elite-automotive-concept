import { expect, test } from "vitest";
import { carEntries, findCars } from "@/lib/car-search";

const brand = (name: string, slug: string, ...models: string[]) => ({ name, slug, models: models.map((m) => ({ name: m, slug: m.toLowerCase().replace(/\W+/g, "-") })) });
const all = carEntries([brand("Hyundai", "hyundai", "Creta", "Creta Electric", "i20", "Verna"), brand("Maruti Suzuki", "maruti-suzuki", "Swift", "Wagon R"), brand("Honda", "honda", "City", "CR-V"), brand("Volkswagen", "volkswagen", "Polo"),
  brand("BMW", "bmw", "3 Series", "X5"), brand("Mercedes-Benz", "mercedes-benz", "A-Class", "C-Class", "CLA"), brand("Lamborghini", "lamborghini", "Huracán"), brand("Mahindra", "mahindra", "Scorpio", "XUV 3XO")]);
const first = (q: string) => findCars(all, q)[0]?.name;

test.each([["creta", "Hyundai Creta"], ["CRETA", "Hyundai Creta"], ["hyundai creta", "Hyundai Creta"], ["i 20", "Hyundai i20"], ["wagonr", "Maruti Suzuki Wagon R"], ["crv", "Honda CR-V"], ["cr-v", "Honda CR-V"], ["vw polo", "Volkswagen Polo"],
  ["3 series", "BMW 3 Series"], ["bmw 3 series 2021", "BMW 3 Series"], ["c class", "Mercedes-Benz C-Class"], ["mercedes", "Mercedes-Benz"], ["mercedes c class", "Mercedes-Benz C-Class"], ["mercedes c", "Mercedes-Benz C-Class"], ["huracan", "Lamborghini Huracán"], ["xuv3xo", "Mahindra XUV 3XO"], ["suzuki", "Maruti Suzuki"]])("%s finds %s first", (q, name) => expect(first(q)).toBe(name));
test.each([["hundai", "Hyundai"], ["creeta", "Hyundai Creta"], ["skorpio", "Mahindra Scorpio"], ["mercedez c class", "Mercedes-Benz C-Class"]])("the misspelt %s still finds %s", (q, name) => expect(first(q)).toBe(name));
test("a brand comes first, followed by its models", () => expect(findCars(all, "hyun").map((c) => c.name)).toEqual(["Hyundai", "Hyundai Creta", "Hyundai Creta Electric", "Hyundai i20", "Hyundai Verna"]));
test("nothing is offered for empty, odd or unknown words", () => { for (const q of ["", "  ", "%%", "zzzz", "spaceship"]) expect(findCars(all, q)).toEqual([]); });
