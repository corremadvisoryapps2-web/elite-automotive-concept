import { usePathname } from "next/navigation";

/** Vercel calls the homepage "/index" when it rebuilds the saved copy, so both names mean the homepage. */
export const cleanPath = (path: string) => (path === "/index" ? "/" : path);
export const usePath = () => cleanPath(usePathname());
