import type { Database } from "./database.types";

type T = Database["public"]["Tables"];
export type Row<K extends keyof T> = T[K]["Row"];
export type Media = Row<"media">;
export type Category = Row<"categories">;
export type StockStatus = Database["public"]["Enums"]["stock_status"];
export type ProductStatus = Database["public"]["Enums"]["product_status"];
export type ReviewStatus = Database["public"]["Enums"]["review_status"];
export type MediaRole = Database["public"]["Enums"]["media_role"];
export type ContactChannel = Database["public"]["Enums"]["contact_channel"];
export type Settings = Row<"site_settings"> & { logo: Media | null };
/** A detail marked on a product photo. `photo` counts from 1; x and y are percentages of the photo. */
export type SpotPoint = { label: string; photo: number; x: number; y: number };
export type SectionItem = { icon?: string; title: string; text?: string; /** Spotlight: product address and markers. */ product?: string; points?: SpotPoint[]; /** Brand story: which photo of the product to show, counted from 1. */ photo?: number; /** Before and after: the "before" photo. */ media_id?: string };
export type Section = Omit<Row<"page_sections">, "items"> & { items: SectionItem[]; media: Media | null };

export type ProductCard = {
  id: string; name: string; slug: string; short_description: string; stock_status: StockStatus;
  is_universal: boolean; is_featured: boolean; is_new_arrival: boolean;
  /** The final price depends on the car. */ price_is_from: boolean; material: string; /** Affects noise, emissions, lights or safety, and has no approval document. */ unverified: boolean;
  /** Empty while the price is hidden. */ display_price: number | null; display_sale_price: number | null; rating_avg: number; rating_count: number;
  categoryName: string; cover: Media | null; /** Second photo, shown when a mouse is over the card. */ second: Media | null;
};

export type PublicReview = {
  id: string; customer_name: string; rating: number; title: string; body: string; vehicle: string;
  is_verified_purchase: boolean; admin_response: string; created_at: string;
  photos: { id: string; path: string; width: number; height: number }[];
  product?: { name: string; slug: string } | null;
};

export type ActionState<D = unknown> = { ok: boolean; message: string; data?: D } | null;

export const STOCK_LABEL: Record<StockStatus, string> = { in_stock: "In Stock", limited_stock: "Limited Stock", out_of_stock: "Out of Stock" };
export const MEDIA_ROLE_LABEL: Record<MediaRole, string> = {
  photo: "Photo", demo_video: "Product video", installation_video: "Installation video", exhaust_sound: "Exhaust sound",
};
