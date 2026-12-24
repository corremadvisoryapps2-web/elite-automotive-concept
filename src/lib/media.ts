import type { Media } from "./types";
import { SUPABASE_URL } from "./env";

/** Paths starting with "/" ship with the website; everything else lives in the public Storage bucket. */
export const fileUrl = (path: string) => (path.startsWith("/") ? path : `${SUPABASE_URL}/storage/v1/object/public/media/${path}`);

export const imageUrl = (m: Pick<Media, "path" | "widths">, target = 960) => {
  const width = m.widths.find((w) => w >= target) ?? m.widths[m.widths.length - 1];
  return fileUrl(`${m.path}-${width}.webp`);
};
export const imageSrcSet = (m: Pick<Media, "path" | "widths">) => m.widths.map((w) => `${fileUrl(`${m.path}-${w}.webp`)} ${w}w`).join(", ");

/** Still picture for a photo or video, or null when there is none. */
export function thumbUrl(m: Media | null | undefined, target = 480): string | null {
  if (!m) return null;
  if (m.kind === "image") return imageUrl(m, target);
  if (m.poster_path) return fileUrl(m.poster_path);
  if (m.provider === "youtube") return `https://i.ytimg.com/vi/${m.external_id}/hqdefault.jpg`;
  return null;
}

export function embedUrl(m: Pick<Media, "provider" | "external_id">): string {
  if (m.provider === "youtube") return `https://www.youtube-nocookie.com/embed/${m.external_id}?autoplay=1&rel=0`;
  if (m.provider === "vimeo") return `https://player.vimeo.com/video/${m.external_id}?autoplay=1`;
  return `https://www.instagram.com/${m.external_id}/embed`;
}

/** Recognises YouTube, Vimeo and Instagram links. Returns null for anything else. */
export function parseVideoLink(input: string): { provider: "youtube" | "vimeo" | "instagram"; external_id: string; external_url: string } | null {
  let url: URL;
  try { url = new URL(input.trim()); } catch { return null; }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  if (host === "youtube.com" || host === "youtu.be") {
    const id = host === "youtu.be" ? parts[0] : parts[0] === "watch" ? url.searchParams.get("v") : ["shorts", "embed", "live"].includes(parts[0]) ? parts[1] : null;
    return id && /^[\w-]{11}$/.test(id) ? { provider: "youtube", external_id: id, external_url: `https://www.youtube.com/watch?v=${id}` } : null;
  }
  if (host === "vimeo.com") {
    const id = parts.find((p) => /^\d{6,12}$/.test(p));
    return id ? { provider: "vimeo", external_id: id, external_url: `https://vimeo.com/${id}` } : null;
  }
  if (host === "instagram.com") {
    const i = parts.findIndex((p) => ["reel", "reels", "p", "tv"].includes(p));
    const code = i >= 0 ? parts[i + 1] : undefined;
    if (!code || !/^[\w-]{5,40}$/.test(code)) return null;
    const id = `${parts[i] === "p" ? "p" : parts[i] === "tv" ? "tv" : "reel"}/${code}`;
    return { provider: "instagram", external_id: id, external_url: `https://www.instagram.com/${id}/` };
  }
  return null;
}
