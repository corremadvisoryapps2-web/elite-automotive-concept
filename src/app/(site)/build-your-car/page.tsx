import type { Metadata } from "next";
import { PlannerPage } from "@/components/planner/page";
import { studioMode } from "@/lib/ai-image";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Build Your Car: Plan Your Modification and Estimate the Cost", path: "/build-your-car", description: "Choose your car, pick parts that are listed for it, see an estimate and ask for one quotation. Free, with no account." });
export default function BuildYourCarPage() { return <PlannerPage ai={studioMode() === "on"} />; }
