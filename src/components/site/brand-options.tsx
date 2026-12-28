import type { VehicleOption } from "@/lib/data";

/** Car brands for a select box, with luxury brands in a group of their own. */
export function BrandOptions({ vehicles }: { vehicles: Pick<VehicleOption, "name" | "slug" | "luxury">[] }) {
  return ([["Cars", false], ["Luxury and performance cars", true]] as const).map(([label, luxury]) => {
    const list = vehicles.filter((v) => v.luxury === luxury);
    return list.length > 0 && <optgroup key={label} label={label}>{list.map((v) => <option key={v.slug} value={v.slug}>{v.name}</option>)}</optgroup>;
  });
}
