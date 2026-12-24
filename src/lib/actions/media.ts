"use server";
import { randomUUID } from "node:crypto";
import sharp, { type OutputInfo } from "sharp";
import { z } from "zod";
import { ActionError, authorise } from "../auth";
import { parseVideoLink } from "../media";
import { SUPABASE_KEY } from "../env";
import { serviceDb } from "../supabase/service";
import type { Media } from "../types";
import { check, refreshSite, run, text, uuid } from "./helpers";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const VIDEO_TYPES = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" } as const;
const MAX_IMAGE = 20 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;
const WIDTHS = [480, 960, 1600];
const uploadPermissions = ["media"] as const;

/** Step 1: after checking permission, hand the browser a one-time link so large files go straight to storage. */
export async function createUpload(input: { type: string; size: number }) {
  return run(async () => {
    await authorise(...uploadPermissions);
    const isImage = (IMAGE_TYPES as readonly string[]).includes(input.type);
    const isVideo = input.type in VIDEO_TYPES;
    if (!isImage && !isVideo) throw new ActionError("This file type is not supported. Use JPG, PNG or WebP photos, or MP4, WebM or MOV videos.");
    if (isImage && input.size > MAX_IMAGE) throw new ActionError("This photo is larger than 20 MB.");
    if (isVideo && input.size > MAX_VIDEO) throw new ActionError("This video is larger than 50 MB. Upload it to YouTube and add the link instead.");
    const path = `${randomUUID()}`;
    const { data } = check(await serviceDb().storage.from("incoming").createSignedUploadUrl(path));
    return { message: "", data: { path, url: data!.signedUrl, apikey: SUPABASE_KEY } };
  });
}

/** Re-encodes a photo. This proves it really is one, removes hidden data such as GPS location, and makes small versions. */
async function storeImage(raw: Buffer, trim: boolean) {
  let img: Buffer, meta: OutputInfo;
  try {
    const input = await sharp(raw, { limitInputPixels: 80_000_000 }).metadata();
    if (!["jpeg", "png", "webp"].includes(input.format ?? "")) throw new Error("format");
    let pipe = sharp(raw, { limitInputPixels: 80_000_000 }).rotate();
    if (trim) pipe = sharp(await pipe.trim({ threshold: 40 }).toBuffer());
    ({ data: img, info: meta } = await pipe.resize({ width: 1600, withoutEnlargement: true }).png({ compressionLevel: 2 }).toBuffer({ resolveWithObject: true }));
  } catch {
    throw new ActionError("This file could not be read as a photo. Save it as JPG or PNG and try again.");
  }
  const widths = [...WIDTHS.filter((w) => w < meta.width), meta.width];
  const path = `images/${randomUUID()}`;
  const store = serviceDb().storage.from("media");
  let size = 0;
  await Promise.all(widths.map(async (w) => {
    const out = await sharp(img).resize({ width: w }).webp({ quality: trim ? 95 : 80 }).toBuffer();
    size += out.length;
    check(await store.upload(`${path}-${w}.webp`, out, { contentType: "image/webp", cacheControl: "31536000" }));
  }));
  return { path, widths, width: meta.width, height: meta.height, size_bytes: size, mime: "image/webp" };
}

const isRealVideo = (b: Buffer) => b.subarray(4, 8).toString("latin1") === "ftyp" || b.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));

/** Step 2: check the uploaded file, move it into the public library and record it. */
export async function finishUpload(input: { path: string; type: string; name: string; alt?: string; trim?: boolean; poster?: string | null }) {
  return run<Media>(async () => {
    const { admin, db } = await authorise(...uploadPermissions);
    const incomingPath = uuid.parse(input.path);
    const title = input.name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").slice(0, 200);
    const alt = text(300, "Alt text").parse(input.alt ?? "");
    const incoming = serviceDb().storage.from("incoming");
    try {
      if (input.type in VIDEO_TYPES) {
        const { data: signed } = check(await incoming.createSignedUrl(incomingPath, 60));
        const head = await fetch(signed!.signedUrl, { headers: { Range: "bytes=0-63" }, cache: "no-store" });
        if (head.status !== 206) throw new Error(`storage ignored the range request (${head.status})`);   // never load a whole video into memory
        const first = Buffer.from(await head.arrayBuffer());
        if (!isRealVideo(first)) throw new ActionError("This file is not a valid video.");
        const size = Number(head.headers.get("content-range")?.split("/")[1] ?? 0) || null;
        const base = `videos/${randomUUID()}`;
        const path = `${base}.${VIDEO_TYPES[input.type as keyof typeof VIDEO_TYPES]}`;
        let poster_path: string | null = null, width: number | null = null, height: number | null = null;
        if (input.poster?.startsWith("data:image/jpeg;base64,") && input.poster.length < 1_500_000) {
          try {
            const { data, info } = await sharp(Buffer.from(input.poster.slice(23), "base64")).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer({ resolveWithObject: true });
            check(await serviceDb().storage.from("media").upload(`${base}-poster.webp`, data, { contentType: "image/webp", cacheControl: "31536000" }));
            [poster_path, width, height] = [`${base}-poster.webp`, info.width, info.height];
          } catch (e) { console.error("poster skipped", e); }
        }
        check(await incoming.move(incomingPath, path, { destinationBucket: "media" }));
        const { data } = check(await db.from("media").insert({ kind: "video", path, poster_path, width, height, size_bytes: size, mime: input.type, title, alt, created_by: admin.id }).select().single());
        return { message: "Video uploaded.", data: data! };
      }
      const { data: file } = check(await incoming.download(incomingPath));
      const stored = await storeImage(Buffer.from(await file!.arrayBuffer()), input.trim === true);
      const { data } = check(await db.from("media").insert({ kind: "image", ...stored, title, alt, created_by: admin.id }).select().single());
      return { message: "Photo uploaded.", data: data! };
    } finally {
      await incoming.remove([incomingPath]);
    }
  });
}

export async function addVideoLink(url: string, title: string) {
  return run<Media>(async () => {
    const { admin, db } = await authorise(...uploadPermissions);
    const parsed = parseVideoLink(url);
    if (!parsed) throw new ActionError("Paste a full YouTube, Vimeo or Instagram video link.");
    const { data } = check(await db.from("media").insert({ kind: "external_video", ...parsed, title: text(200, "Title").parse(title) || "Video", created_by: admin.id }).select().single());
    return { message: "Video link added.", data: data! };
  });
}

export async function updateMedia(id: string, values: { title: string; alt: string }) {
  return run(async () => {
    const { db } = await authorise("media");
    check(await db.from("media").update({ title: text(200, "Title").parse(values.title), alt: text(300, "Alt text").parse(values.alt) }).eq("id", uuid.parse(id)));
    refreshSite();
    return { message: "Details saved." };
  });
}

const storedFiles = (m: Media) => (!m.path || m.path.startsWith("/") ? [] : [
  ...(m.kind === "image" ? m.widths.map((w) => `${m.path}-${w}.webp`) : [m.path]),
  ...(m.poster_path ? [m.poster_path] : []),
]);

export async function deleteMedia(ids: string[]) {
  return run(async () => {
    const { db } = await authorise("media");
    const { data } = check(await db.from("media").delete().in("id", z.array(uuid).min(1).max(100).parse(ids)).select());
    const files = (data ?? []).flatMap(storedFiles);
    if (files.length) {
      const { error } = await serviceDb().storage.from("media").remove(files);
      if (error) console.error("files left behind in storage", files, error.message);
    }
    refreshSite();
    return { message: data?.length === 1 ? "Deleted." : `${data?.length ?? 0} files deleted.` };
  });
}

/** Swaps a file for another one everywhere it is used, then deletes the old one. */
export async function replaceMedia(oldId: string, newId: string) {
  return run(async () => {
    const { db } = await authorise("media");
    const [from, to] = [uuid.parse(oldId), uuid.parse(newId)];
    const { data: both } = check(await db.from("media").select().in("id", [from, to]));
    const [oldMedia, newMedia] = [both?.find((m) => m.id === from), both?.find((m) => m.id === to)];
    if (!oldMedia || !newMedia) throw new ActionError("This file no longer exists.");
    if ((oldMedia.kind === "image") !== (newMedia.kind === "image")) throw new ActionError("Replace a photo with a photo, or a video with a video.");
    // The new file takes over the old record, so every product, gallery item and page keeps pointing at it.
    const { path, widths, width, height, size_bytes, mime, poster_path, external_url, provider, external_id, kind } = newMedia;
    check(await db.from("media").delete().eq("id", to));
    check(await db.from("media").update({ path, widths, width, height, size_bytes, mime, poster_path, external_url, provider, external_id, kind }).eq("id", from));
    const files = storedFiles(oldMedia);
    if (files.length) await serviceDb().storage.from("media").remove(files);
    refreshSite();
    return { message: "Replaced everywhere it was used." };
  });
}

export async function listMedia(input: { kind?: "image" | "video"; q?: string; page?: number }) {
  return run(async () => {
    const { db } = await authorise("media", "products", "gallery", "content", "categories", "settings");
    const page = Math.max(0, input.page ?? 0);
    let query = db.from("media").select("*").order("created_at", { ascending: false }).order("id").range(page * 24, page * 24 + 24);
    if (input.kind === "image") query = query.eq("kind", "image");
    if (input.kind === "video") query = query.neq("kind", "image");
    if (input.q) query = query.ilike("title", `%${input.q.replace(/[%_\\]/g, "\\$&").slice(0, 80)}%`);
    const { data } = check(await query);
    return { message: "", data: { items: (data ?? []).slice(0, 24), more: (data ?? []).length > 24 } };
  });
}

/** Address of a private review photograph, valid for ten minutes. */
export async function reviewPhotoUrls(paths: string[]): Promise<Record<string, string>> {
  await authorise("reviews");
  if (!paths.length) return {};
  const { data } = await serviceDb().storage.from("review-photos").createSignedUrls(paths, 600);
  return Object.fromEntries((data ?? []).filter((d) => d.path && d.signedUrl).map((d) => [d.path!, d.signedUrl!]));
}
