import { PARTS } from "@/components/machine/parts";

/** The places on the car, plus the parts that sit under the bonnet and have no mark on it. */
export const GROUPS: { key: string; name: string; text: string; categories: string[] }[] = [
  ...PARTS.map(({ key, name, text, categories }) => ({ key, name, text, categories })),
  { key: "intake", name: "Air filters and intakes", text: "They sit in the engine bay and can make the intake easier to hear.", categories: ["air-filters"] },
];
export const groupOf = (category: string) => GROUPS.find((g) => g.categories.includes(category));
