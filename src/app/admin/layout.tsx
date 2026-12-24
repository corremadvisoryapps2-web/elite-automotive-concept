import type { Metadata } from "next";
export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export const maxDuration = 60;                          // room for large photo uploads
export default function AdminRoot({ children }: { children: React.ReactNode }) { return children; }
