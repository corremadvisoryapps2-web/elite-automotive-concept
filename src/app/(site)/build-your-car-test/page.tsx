import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PlannerPage } from "@/components/planner/page";
import { studioMode } from "@/lib/ai-image";

export const metadata: Metadata = { title: "Build Your Car (test)", robots: { index: false, follow: false } };

/** For the owner to try "Build Your Car" with AI pictures before customers see them. Not linked anywhere. Exists only while CAR_STUDIO=test. */
export default function StudioTestPage() {
  if (studioMode() === "on") redirect("/build-your-car");
  if (studioMode() !== "test") notFound();
  return <PlannerPage ai />;
}
