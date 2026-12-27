export const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120).replace(/-+$/, "");

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(iso));
export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(iso));
export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
/** Whole percent off, rounded down so it never promises more than the customer gets. */
export const percentOff = (price: number, sale: number) => (price > 0 && sale > 0 && sale < price ? Math.floor(((price - sale) * 100) / price + 1e-9) : 0);
/** The price after a percentage off, in whole rupees. */
export const priceAfter = (price: number, percent: number) => Math.floor(price * (1 - percent / 100) + 1e-9);
export const formatBytes = (n: number) => (n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);

/** "2018 to 2022", "2018 onwards", "up to 2022", or "" when no years were entered. */
export const formatYears = (from: number | null, to: number | null) =>
  from && to ? (from === to ? `${from}` : `${from} to ${to}`) : from ? `${from} onwards` : to ? `Up to ${to}` : "";

export const truncate = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, "")}…`);
/** Plain text from the simple formatting used in descriptions. */
export const plainText = (s: string) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*#>_`]/g, "").replace(/\s+/g, " ").trim();

/** Today's date in India as YYYY-MM-DD, whatever the server's own time zone is. */
export const todayInIndia = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
