import { imageUrl } from "@/lib/media";
import type { Settings } from "@/lib/types";

/** The logo uploaded in the admin panel, or the supplied brand logo when none has been uploaded. */
export function logoOf(s: Settings) {
  return s.logo?.kind === "image" ? { src: imageUrl(s.logo, 480), width: s.logo.width ?? 710, height: s.logo.height ?? 248 } : { src: "/brand/logo-clear.webp", width: 710, height: 248 };
}
