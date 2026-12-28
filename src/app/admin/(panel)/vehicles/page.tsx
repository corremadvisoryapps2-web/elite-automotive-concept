import type { Metadata } from "next";
import { VehicleManager } from "@/components/admin/lists";
import { PageHead } from "@/components/admin/parts";
import { adminBrands } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Cars" };
export default async function VehiclesPage() {
  const { db } = await requireAdmin("vehicles");
  return (<><PageHead title="Car Brands and Models" text="Customers can choose any car in this list. Parts marked for that car come first, then universal ones." /><VehicleManager brands={await adminBrands(db)} /></>);
}
