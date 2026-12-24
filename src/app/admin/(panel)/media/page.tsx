import type { Metadata } from "next";
import { MediaLibrary } from "@/components/admin/media";
import { PageHead } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Media library" };
export default async function MediaPage() {
  await requireAdmin("media");
  return (<><PageHead title="Media Library" text="Every photo and video on your website. Photos are resized and compressed automatically." /><MediaLibrary /></>);
}
