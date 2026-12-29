import type { Metadata } from "next";
import { PageHead, Panel } from "@/components/admin/parts";
import { StudioLimitForm } from "@/components/admin/studio-form";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { studioLimits, studioUse } from "@/lib/studio-limit";

export const metadata: Metadata = { title: "AI car pictures" };
export default async function CarPicturesPage() {
  await requireAdmin("super");
  const { daily, visitor } = await studioLimits(), { used, again } = await studioUse(daily);
  return (
    <><PageHead title="AI Car Pictures" text="Build Your Car makes a picture of the customer's car. Each new picture costs about ₹6 from your Google credit. A picture that was made before is free." />
      <div className="grid max-w-3xl gap-6">
        <Panel title="Used now"><p className="font-heading text-4xl font-bold text-white">{used} of {daily}</p><p className="mt-2 text-sm">{again ? `The count starts again on ${formatDateTime(again)}.` : "No new pictures in the last 24 hours."}</p></Panel>
        <Panel title="Daily limit" text="A change works at once. When the limit is reached, customers can still choose parts and ask for a quotation."><StudioLimitForm key={`${daily}-${visitor}`} daily={daily} visitor={visitor} /></Panel>
      </div></>
  );
}
