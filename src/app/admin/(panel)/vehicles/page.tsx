import type { Metadata } from "next";
import { VehicleManager } from "@/components/admin/lists";
import { PageHead } from "@/components/admin/parts";
import { adminBrands } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Cars" };
export default async function VehiclesPage() {
  const { db } = await requireAdmin("vehicles");
  return (<><PageHead title="Car Brands and Models" text="Customers can search for a car once a published product is marked as compatible with it." /><VehicleManager brands={await adminBrands(db)} /></>);
}
