import { imageSrcSet, imageUrl, thumbUrl } from "@/lib/media";
import type { Media } from "@/lib/types";

/** Responsive photo. The browser picks the smallest suitable version, which keeps mobile data use low. */
export function MediaImage({ media, sizes, alt, className = "", priority = false, loading }: { media: Media; sizes: string; alt?: string; className?: string; priority?: boolean; loading?: "eager" | "lazy" }) {
  const isImage = media.kind === "image";
  const src = isImage ? imageUrl(media) : thumbUrl(media, 960);
  if (!src) return null;
  return (
     
    <img
      src={src} srcSet={isImage ? imageSrcSet(media) : undefined} sizes={isImage ? sizes : undefined}
      width={media.width ?? 1600} height={media.height ?? 1200} alt={alt ?? media.alt} className={className}
      loading={loading ?? (priority ? "eager" : "lazy")} fetchPriority={priority ? "high" : undefined} decoding="async"
    />
  );
}
