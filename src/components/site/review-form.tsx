"use client";
import { CircleCheck, Star, X } from "lucide-react";
import { useActionState, useRef, useState, useTransition } from "react";
import { submitReview } from "@/lib/actions/reviews";
import type { ActionState } from "@/lib/types";

/** Shrinks a phone photo in the browser so it uploads quickly on mobile data. */
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
  if (!blob) throw new Error("unreadable");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export function ReviewForm({ productId, productName }: { productId: string; productName: string }) {
  const [state, action] = useActionState<ActionState, FormData>(submitReview, null);
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const [problem, setProblem] = useState("");
  const started = useRef(0);

  if (state?.ok) return <div role="status" className="card flex gap-3 p-5"><CircleCheck className="size-6 shrink-0 text-in-stock" aria-hidden="true" /><p className="text-white">{state.message}</p></div>;
  if (!open) return <button type="button" className="btn btn-outline" onClick={() => { started.current = Date.now(); setOpen(true); }}>Write a Review</button>;

  const addPhotos = async (files: FileList | null) => {
    setProblem("");
    for (const f of [...(files ?? [])].slice(0, 3 - photos.length)) {
      try { const file = await shrink(f); setPhotos((p) => [...p, { file, url: URL.createObjectURL(file) }].slice(0, 3)); }
      catch { setProblem(`“${f.name}” could not be read. Please use a JPG or PNG photo.`); }
    }
  };
  return (
    <form noValidate className="card space-y-5 p-5 sm:p-7" onSubmit={(e) => {
      e.preventDefault();
      const form = e.currentTarget;
      setProblem("");
      if (!rating) { setProblem("Please choose a star rating."); return; }
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      data.set("rating", String(rating)); data.set("product_id", productId); data.set("started", String(started.current));
      data.delete("photos"); photos.forEach((p) => data.append("photos", p.file));
      start(() => action(data));
    }}>
      <h3 className="font-heading text-2xl font-bold">Review {productName}</h3>
      <fieldset>
        <legend className="label">Your rating</legend>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-electric">
              <input type="radio" name="rating-choice" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <Star className={`size-8 ${n <= rating ? "fill-star text-star" : "text-edge"}`} aria-hidden="true" /><span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="r-name" className="label">Name</label><input id="r-name" name="customer_name" required minLength={2} maxLength={80} autoComplete="name" className="field" /></div>
        <div><label htmlFor="r-email" className="label">Email</label><input id="r-email" name="email" type="email" required maxLength={254} autoComplete="email" aria-describedby="r-email-hint" className="field" /><p id="r-email-hint" className="hint">Private. Never shown on the website.</p></div>
      </div>
      <div><label htmlFor="r-title" className="label">Review title</label><input id="r-title" name="title" required minLength={2} maxLength={120} className="field" /></div>
      <div><label htmlFor="r-body" className="label">Your review</label><textarea id="r-body" name="body" required minLength={10} maxLength={3000} rows={5} className="field" /></div>
      <div><label htmlFor="r-car" className="label">Your car (optional)</label><input id="r-car" name="vehicle" maxLength={120} placeholder="Brand and model" className="field" /></div>
      <div>
        <label htmlFor="r-photos" className="label">Photos (optional, up to 3)</label>
        <input id="r-photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={photos.length >= 3} onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} className="field file:mr-3 file:rounded file:border-0 file:bg-carbon file:px-3 file:py-1.5 file:text-sm file:text-white" />
        {photos.length > 0 && <ul className="mt-3 flex gap-3">{photos.map((p, i) => (
          <li key={p.url} className="relative"><img src={p.url} alt={`Your photo ${i + 1}`} className="size-20 rounded object-cover" />
            <button type="button" onClick={() => setPhotos(photos.filter((x) => x !== p))} aria-label={`Remove photo ${i + 1}`} className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-white text-midnight"><X className="size-4" /></button></li>))}</ul>}
      </div>
      <div className="absolute -left-[9999px]" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex items-start gap-3 text-sm leading-relaxed"><input type="checkbox" name="consent" required className="mt-0.5 size-5 shrink-0 accent-electric" />I agree that Elite Automotive Concepts may store my details and publish my name, review, car details and photos on this website.</label>
      {(problem || (state && !state.ok)) && <p role="alert" className="text-danger-text">{problem || state?.message}</p>}
      <button disabled={pending} className="btn btn-primary min-h-13 w-full text-base sm:w-auto sm:px-8">{pending ? "Sending…" : "Submit Review"}</button>
    </form>
  );
}
