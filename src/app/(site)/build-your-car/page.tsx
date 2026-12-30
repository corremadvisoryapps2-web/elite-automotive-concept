import type { Metadata } from "next";
import { PlannerPage } from "@/components/planner/page";
import { studioMode } from "@/lib/ai-image";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata: Metadata = pageMeta({ title: "Build Your Car: Find Parts That Fit and Estimate the Cost", path: "/build-your-car", description: "Choose your car, pick parts that are listed for it, see an estimate and ask for one quotation. You can also see a product on your own car." });
export default function BuildYourCarPage() { return <PlannerPage ai={studioMode() === "on"} />; }
