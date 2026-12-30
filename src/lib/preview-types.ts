/** One product on one car in one colour. The customer can open it again at any time. */
export type Unlock = { id: string; product_id: string | null; product_name: string; brand: string; model: string; car: string; /** 0: no year chosen. */ year: number; fuel: string; colour: string };
export type PreviewState = { email: string; /** Products that can still be unlocked. */ left: number; unlocks: Unlock[] };
