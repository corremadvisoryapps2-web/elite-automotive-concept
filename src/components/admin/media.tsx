"use client";
import { Film, ImagePlus, Link2, Search, Trash2, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { addVideoLink, createUpload, deleteMedia, finishUpload, listMedia, replaceMedia, updateMedia } from "@/lib/actions/media";
import { formatBytes } from "@/lib/format";
import { thumbUrl } from "@/lib/media";
import type { Media } from "@/lib/types";
import { ActionButton, useAction, useToast } from "./ui";

export type Kind = "image" | "video" | "any";
const ACCEPT: Record<Kind, string> = { image: "image/jpeg,image/png,image/webp", video: "video/mp4,video/webm,video/quicktime", any: "image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" };

/** Takes a still from a video to use as its thumbnail. Skipped quietly if this browser cannot play the file. */
function grabPoster(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    const finish = (v: string | null) => { clearTimeout(timer); URL.revokeObjectURL(url); resolve(v); };
    const timer = setTimeout(() => finish(null), 8000);
    video.muted = true; video.playsInline = true; video.preload = "auto"; video.src = url;
    video.onerror = () => finish(null);
    video.onloadeddata = () => { video.currentTime = Math.min(1, (video.duration || 2) / 3); };
    video.onseeked = () => {
      try {
        const c = document.createElement("canvas"), k = Math.min(1, 960 / video.videoWidth);
        c.width = Math.round(video.videoWidth * k); c.height = Math.round(video.videoHeight * k);
        c.getContext("2d")!.drawImage(video, 0, 0, c.width, c.height);
        finish(c.toDataURL("image/jpeg", 0.8));
      } catch { finish(null); }
    };
  });
}

function sendFile(url: string, apikey: string, file: File, onProgress: (n: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("PUT", url);
    x.setRequestHeader("apikey", apikey);
    x.setRequestHeader("content-type", file.type);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 95));
    x.onload = () => (x.status < 300 ? resolve() : reject(new Error("The upload was refused. Please try again.")));
    x.onerror = () => reject(new Error("The connection dropped during the upload. Please try again."));
    x.send(file);
  });
}

type Job = { id: string; name: string; progress: number; error?: string };

export function Uploader({ kind = "any", multiple = true, trim, onUploaded, compact }: { kind?: Kind; multiple?: boolean; trim?: boolean; onUploaded: (m: Media) => void; compact?: boolean }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const patch = (id: string, change: Partial<Job>) => setJobs((j) => j.map((x) => (x.id === id ? { ...x, ...change } : x)));

  const upload = async (files: File[]) => {
    const list = (multiple ? files : files.slice(0, 1)).map((file) => ({ file, id: crypto.randomUUID() }));
    setJobs((j) => [...j.filter((x) => x.error), ...list.map(({ file, id }) => ({ id, name: file.name, progress: 0 }))]);
    let done = 0;
    for (const { file, id } of list) {
      try {
        const link = await createUpload({ type: file.type, size: file.size });
        if (!link.ok || !link.data) throw new Error(link.message);
        const poster = file.type.startsWith("video/") ? await grabPoster(file) : null;
        await sendFile(link.data.url, link.data.apikey, file, (progress) => patch(id, { progress }));
        const saved = await finishUpload({ path: link.data.path, type: file.type, name: file.name, trim, poster });
        if (!saved.ok || !saved.data) throw new Error(saved.message);
        onUploaded(saved.data);
        done++;
        setJobs((j) => j.filter((x) => x.id !== id));
      } catch (e) { patch(id, { error: e instanceof Error && e.message ? e.message : "The upload failed. Please try again." }); }
    }
    if (done) toast({ ok: true, message: done === 1 ? "Upload complete." : `${done} files uploaded.` });
  };
  return (
    <div>
      <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload([...e.dataTransfer.files]); }}
        className={`flex w-full items-center justify-center gap-3 rounded border-2 border-dashed px-4 text-center font-medium text-white transition-colors hover:border-electric ${compact ? "py-4" : "flex-col py-8"} ${over ? "border-electric bg-carbon" : "border-edge"}`}>
        <Upload className="size-6 text-electric" aria-hidden="true" />
        <span>{kind === "video" ? "Upload videos" : kind === "image" ? (multiple ? "Upload photos" : "Upload a photo") : "Upload photos or videos"}<span className="block text-sm font-normal text-silver">{kind !== "video" && "JPG, PNG or WebP up to 20 MB. "}{kind !== "image" && "MP4, WebM or MOV up to 50 MB."}</span></span>
      </button>
      <input ref={input} type="file" accept={ACCEPT[kind]} multiple={multiple} className="sr-only" tabIndex={-1} aria-label="Choose files to upload" onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; if (f.length) upload(f); }} />
      {jobs.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm" aria-live="polite">{jobs.map((j) => (
          <li key={j.id} className="rounded bg-midnight p-3"><div className="flex justify-between gap-3"><span className="truncate text-white">{j.name}</span>{j.error ? <button type="button" className="text-electric underline" onClick={() => setJobs(jobs.filter((x) => x.id !== j.id))}>Dismiss</button> : <span>{j.progress >= 95 ? "Processing…" : `${j.progress}%`}</span>}</div>
            {j.error ? <p role="alert" className="mt-1 text-danger-text">{j.error}</p> : <div className="mt-2 h-1.5 overflow-hidden rounded bg-carbon"><div className="h-full bg-electric transition-[width]" style={{ width: `${j.progress}%` }} /></div>}</li>))}</ul>
      )}
    </div>
  );
}

export function VideoLinkForm({ onAdded }: { onAdded: (m: Media) => void }) {
  const { act, pending } = useAction();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const add = () => act(async () => { const r = await addVideoLink(url, title); if (r.data) onAdded(r.data); return r; }, (r) => { if (r.ok) { setUrl(""); setTitle(""); } });
  return (
    <div className="grid gap-2 sm:grid-cols-[1fr_12rem_auto]">
      <input aria-label="Video link" placeholder="YouTube, Vimeo or Instagram link" className="field" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
      <input aria-label="Video title" placeholder="Title (optional)" className="field" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} />
      <button type="button" className="btn btn-outline" disabled={pending || !url.trim()} onClick={add}><Link2 className="size-4" aria-hidden="true" />Add Link</button>
    </div>
  );
}

export function Thumb({ media, className = "" }: { media: Media; className?: string }) {
  const src = thumbUrl(media);
  return (
    <span className={`relative block overflow-hidden rounded bg-carbon ${className}`}>
      {src ? <img src={src} alt={media.alt || media.title} loading="lazy" className="size-full object-cover" /> : <span className="grid size-full place-items-center"><Film className="size-7 text-edge" aria-label={media.title || "Video"} /></span>}
      {media.kind !== "image" && src && <span className="absolute right-1 bottom-1 rounded bg-midnight/80 p-1 text-white"><Film className="size-3.5" aria-label="Video" /></span>}
    </span>
  );
}

function useLibrary(kind: Kind) {
  const [items, setItems] = useState<Media[] | null>(null);
  const [more, setMore] = useState(false);
  const [page, setPage] = useState(0);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async (n: number, search: string) => {
    const r = await listMedia({ kind: kind === "any" ? undefined : kind, page: n, q: search });
    if (!r.ok || !r.data) { setError(r.message); setItems((x) => x ?? []); return; }
    const { items: got, more: hasMore } = r.data;
    setItems((old) => (n === 0 ? got : [...(old ?? []), ...got])); setMore(hasMore); setPage(n);
  }, [kind]);
  useEffect(() => { const t = setTimeout(() => load(0, q), q ? 300 : 0); return () => clearTimeout(t); }, [q, load]);
  return { items, setItems, more, q, setQ, error, next: () => load(page + 1, q) };
}

/** Choose existing files or upload new ones. */
export function MediaPicker({ open, onClose, onPick, kind = "any", multiple, canUpload, trim }: { open: boolean; onClose: () => void; onPick: (m: Media[]) => void; kind?: Kind; multiple?: boolean; canUpload: boolean; trim?: boolean }) {
  return <Modal open={open} onClose={onClose} title={kind === "video" ? "Choose videos" : kind === "image" ? "Choose photos" : "Choose media"} className="max-w-3xl"><PickerBody {...{ onClose, onPick, kind, multiple, canUpload, trim }} /></Modal>;
}
function PickerBody({ onClose, onPick, kind, multiple, canUpload, trim }: { onClose: () => void; onPick: (m: Media[]) => void; kind: Kind; multiple?: boolean; canUpload: boolean; trim?: boolean }) {
  const lib = useLibrary(kind);
  const [chosen, setChosen] = useState<Media[]>([]);
  const choose = (m: Media[]) => { onPick(m); onClose(); };
  const uploaded = (m: Media) => { lib.setItems((x) => [m, ...(x ?? [])]); if (multiple) setChosen((c) => [...c, m]); else choose([m]); };
  const toggle = (m: Media) => (multiple ? setChosen((c) => (c.some((x) => x.id === m.id) ? c.filter((x) => x.id !== m.id) : [...c, m])) : choose([m]));
  return (
    <div className="space-y-4">
      {canUpload && <Uploader compact kind={kind} multiple={!!multiple} trim={trim} onUploaded={uploaded} />}
      {canUpload && kind !== "image" && <VideoLinkForm onAdded={uploaded} />}
      <div className="relative"><Search className="pointer-events-none absolute top-3.5 left-3 size-4" aria-hidden="true" /><input type="search" className="field pl-9" placeholder="Search by title" aria-label="Search media" value={lib.q} onChange={(e) => lib.setQ(e.target.value)} /></div>
      {lib.error && <p role="alert" className="text-danger-text">{lib.error}</p>}
      {!lib.items ? <div className="skeleton h-48 rounded" role="status" aria-label="Loading media" /> : lib.items.length === 0 ? <p className="py-8 text-center">Nothing here yet.</p> : (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">{lib.items.map((m) => { const on = chosen.findIndex((x) => x.id === m.id); return (
          <li key={m.id}><button type="button" onClick={() => toggle(m)} aria-pressed={on >= 0} aria-label={`Select ${m.title || "file"}`} className={`relative block w-full rounded border-2 ${on >= 0 ? "border-electric" : "border-transparent hover:border-edge"}`}><Thumb media={m} className="aspect-square" />{on >= 0 && <span className="absolute top-1 left-1 grid size-6 place-items-center rounded-full bg-electric text-xs font-bold text-midnight">{on + 1}</span>}</button></li>); })}</ul>
      )}
      {lib.more && <button type="button" className="btn btn-outline w-full" onClick={lib.next}>Load more</button>}
      {multiple && <div className="sticky bottom-0 -mx-1 flex justify-end gap-3 bg-graphite px-1 py-3"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button type="button" className="btn btn-primary" disabled={!chosen.length} onClick={() => choose(chosen)}>Add {chosen.length || ""} selected</button></div>}
    </div>
  );
}

/** Single photo or video inside a form. */
export function MediaField({ name, label, initial, kind = "image", canUpload, hint, trim }: { name: string; label: string; initial: Media | null; kind?: Kind; canUpload: boolean; hint?: string; trim?: boolean }) {
  const [media, setMedia] = useState(initial);
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="label">{label}</p>
      <input type="hidden" name={name} value={media?.id ?? ""} />
      <div className="flex items-center gap-4">
        {media && <Thumb media={media} className="aspect-4/3 w-32" />}
        <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-outline" onClick={() => setOpen(true)}><ImagePlus className="size-4" aria-hidden="true" />{media ? "Change" : "Choose"}</button>{media && <button type="button" className="btn btn-quiet" onClick={() => setMedia(null)}>Remove</button>}</div>
      </div>
      {hint && <p className="hint">{hint}</p>}
      <MediaPicker open={open} onClose={() => setOpen(false)} kind={kind} canUpload={canUpload} trim={trim} onPick={([m]) => setMedia(m)} />
    </div>
  );
}

export function MediaLibrary() {
  const [kind, setKind] = useState<Kind>("any");
  return (
    <>
      <div className="mb-4 flex gap-2" role="group" aria-label="Show">{([["any", "All"], ["image", "Photos"], ["video", "Videos"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`btn ${kind === k ? "btn-primary" : "btn-outline"}`}>{l}</button>)}</div>
      <LibraryBody key={kind} kind={kind} />
    </>
  );
}
function LibraryBody({ kind }: { kind: Kind }) {
  const lib = useLibrary(kind);
  const [edit, setEdit] = useState<Media | null>(null);
  const add = (m: Media) => lib.setItems((x) => [m, ...(x ?? [])]);
  return (
    <div className="space-y-5">
      <Uploader kind={kind} onUploaded={add} />
      {kind !== "image" && <VideoLinkForm onAdded={add} />}
      <input type="search" className="field" placeholder="Search by title" aria-label="Search media" value={lib.q} onChange={(e) => lib.setQ(e.target.value)} />
      {!lib.items ? <div className="skeleton h-64 rounded" role="status" aria-label="Loading media" /> : lib.items.length === 0 ? <p className="card p-8 text-center">{lib.q ? "No files match your search." : "Your library is empty. Upload your first photo above."}</p> : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">{lib.items.map((m) => <li key={m.id}><button type="button" onClick={() => setEdit(m)} className="block w-full text-left"><Thumb media={m} className="aspect-square border border-carbon" /><span className="mt-1 block truncate text-sm">{m.title || "Untitled"}</span></button></li>)}</ul>
      )}
      {lib.more && <button type="button" className="btn btn-outline w-full" onClick={lib.next}>Load more</button>}
      <Modal open={!!edit} onClose={() => setEdit(null)} title="File details" className="max-w-xl">{edit && <EditMedia media={edit} onSaved={(m) => { lib.setItems((x) => x!.map((y) => (y.id === m.id ? m : y))); setEdit(null); }} onDeleted={() => { lib.setItems((x) => x!.filter((y) => y.id !== edit.id)); setEdit(null); }} onReplaced={() => location.reload()} />}</Modal>
    </div>
  );
}
function EditMedia({ media: m, onSaved, onDeleted, onReplaced }: { media: Media; onSaved: (m: Media) => void; onDeleted: () => void; onReplaced: () => void }) {
  const { act, pending } = useAction();
  const [title, setTitle] = useState(m.title);
  const [alt, setAlt] = useState(m.alt);
  const kind: Kind = m.kind === "image" ? "image" : "video";
  return (
    <div className="space-y-4">
      <Thumb media={m} className="mx-auto max-h-72 w-full [&_img]:object-contain" />
      <p className="text-sm">{m.kind === "external_video" ? <a href={m.external_url!} target="_blank" rel="noopener noreferrer" className="text-electric underline">{m.external_url}</a> : <>{m.width && `${m.width} × ${m.height}`}{m.size_bytes ? `, ${formatBytes(m.size_bytes)} stored` : ""}</>}</p>
      <div><label className="label" htmlFor="m-title">Title</label><input id="m-title" className="field" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} /></div>
      <div><label className="label" htmlFor="m-alt">Alt text</label><input id="m-alt" className="field" value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} aria-describedby="m-alt-hint" /><p id="m-alt-hint" className="hint">Describe the picture for people who cannot see it. It also helps Google.</p></div>
      <button type="button" className="btn btn-primary" disabled={pending} onClick={() => act(() => updateMedia(m.id, { title, alt }), (r) => r.ok && onSaved({ ...m, title, alt }))}>Save Details</button>
      <div className="border-t border-carbon pt-4"><p className="label">Replace file</p><p className="mb-3 text-sm">The new file appears everywhere this one is used.</p><Uploader compact kind={kind} multiple={false} onUploaded={(n) => act(() => replaceMedia(m.id, n.id), (r) => r.ok && onReplaced())} /></div>
      <ActionButton className="btn btn-danger" action={() => deleteMedia([m.id])} onDone={(r) => r.ok && onDeleted()} confirm="This file will be permanently deleted and removed from every product, gallery item and page that uses it."><Trash2 className="size-4" aria-hidden="true" />Delete File</ActionButton>
    </div>
  );
}
