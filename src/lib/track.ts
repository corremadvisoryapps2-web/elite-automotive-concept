import type { ContactChannel } from "./types";

type Event = { type: "visit" } | { type: "view"; product: string } | { type: "click"; product: string | null; channel: ContactChannel; page: string };
declare global { interface Window { gtag?: (...args: unknown[]) => void } }

/** Steps on the way to an enquiry. Sent only when the owner has set up Google Analytics and the visitor has agreed. No personal details. */
export function emit(name: "search" | "find_your_fit" | "machine_part" | "machine_3d" | "car_studio" | "car_studio_fit" | "spotlight" | "clip_sound" | "enquire_open" | "ask_open" | "planner_car" | "planner_add" | "planner_3d" | "planner_save" | "planner_share" | "planner_download" | "planner_enquiry" | "fit_check" | "collection_car" | "ask_question", details: Record<string, string | number | boolean | undefined>) {
  window.gtag?.("event", name, details);
}

export function track(event: Event) {
  const payload = JSON.stringify(event);
  // sendBeacon still gets through when the click opens another app.
  if (!navigator.sendBeacon?.("/api/track", payload)) fetch("/api/track", { method: "POST", body: payload, keepalive: true }).catch(() => {});
  if (event.type === "click") window.gtag?.("event", "contact_click", { channel: event.channel, product_id: event.product ?? undefined });
}
