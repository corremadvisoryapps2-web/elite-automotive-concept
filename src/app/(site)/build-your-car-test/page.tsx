import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarStudio } from "@/components/home/car-studio";
import { studioMode } from "@/lib/ai-image";
import { getExhaustClips, getStudioProducts, getVehicleOptions } from "@/lib/data";

export const metadata: Metadata = { title: "Build Your Car (test)", robots: { index: false, follow: false } };

/** For the owner to try "Build Your Car" with real pictures before it goes on the homepage. Not linked anywhere. Exists only while CAR_STUDIO=test. */
export default async function StudioTestPage() {
  if (studioMode() !== "test") notFound();
  const [vehicles, products, clips] = await Promise.all([getVehicleOptions(), getStudioProducts(), getExhaustClips()]);
  return (
    <section aria-labelledby="studio" className="fit-y overflow-x-clip bg-[radial-gradient(60%_50%_at_38%_60%,#1b232b,transparent)] py-12">
      <div className="mx-auto max-w-[100rem] px-5 sm:px-8">
        <CarStudio vehicles={vehicles} products={products} general={clips.find((c) => c.sound && !c.product && c.media.kind === "video") ?? null}>
          <h1 id="studio" className="h-display">Build Your Car.</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed">Choose your car and colour, add a part and see how it could look.</p>
        </CarStudio>
      </div>
    </section>
  );
}
