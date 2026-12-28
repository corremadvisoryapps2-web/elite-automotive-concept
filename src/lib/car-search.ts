import type { VehicleOption } from "./data";

export type Car = { brand: string; model: string; name: string };
type Entry = Car & { words: string[]; joined: string; model0: string };

const words = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const OTHER_NAMES: Record<string, string[]> = { volkswagen: ["vw"], chevrolet: ["chevy"], "maruti-suzuki": ["marutisuzuki"], "land-rover": ["landrover"], "rolls-royce": ["rollsroyce"], "aston-martin": ["astonmartin"] };

/** Every brand and every model, ready to search. */
export function carEntries(vehicles: Pick<VehicleOption, "name" | "slug" | "models">[]): Entry[] {
  return vehicles.flatMap((b) => [{ slug: "", name: "" }, ...b.models].map((m) => {
    const own = words(m.name), all = [...words(b.name), ...own];
    return { brand: b.slug, model: m.slug, name: `${b.name} ${m.name}`.trim(), words: [...all, ...(OTHER_NAMES[b.slug] ?? [])], joined: all.join(""), model0: own.join("") };
  }));
}

/** How many letters differ between two words. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) row = row.reduce<number[]>((next, _, j) => { next.push(j ? Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1])) : i); return next; }, []);
  return row[b.length];
}

/** Finds cars the way people type them: "creta", "wagonr", "vw polo", "bmw 3 series 2021". Spelling mistakes count only when nothing matches as typed. */
export function findCars(entries: Entry[], text: string, limit = 30): Car[] {
  const typed = words(text), named = typed.filter((w) => !/^(19|20)\d\d$/.test(w)), q = named.length ? named : typed, whole = q.join("");
  if (!whole) return [];
  // Best first: the very name, then names that start this way, then those with the most whole words in common.
  const rank = (e: Entry) => (e.model0 === whole || e.joined === whole ? 0 : e.model0.startsWith(whole) ? 1 : 2 + q.filter((w) => !e.words.includes(w)).length + (e.model ? 0.5 : 0));
  const pick = (test: (e: Entry) => boolean) => entries.filter(test).map((e, i) => ({ e, i, r: rank(e) })).sort((a, b) => a.r - b.r || a.i - b.i).slice(0, limit).map(({ e }) => ({ brand: e.brand, model: e.model, name: e.name }));
  const exact = pick((e) => q.every((w) => e.words.some((x) => x.startsWith(w)) || e.model0.startsWith(w)) || e.model0.startsWith(whole) || e.joined.startsWith(whole));
  if (exact.length) return exact;
  const close = (w: string, x: string) => x.startsWith(w) || (w.length >= 4 && distance(w, x) <= (w.length >= 7 ? 2 : 1));
  return pick((e) => q.every((w) => [...e.words, e.model0].some((x) => close(w, x))));
}
