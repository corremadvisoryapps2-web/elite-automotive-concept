"use client";
import type { ReactNode } from "react";
import { instagramProfileUrl } from "@/lib/contact";
import { track } from "@/lib/track";
import { useContactInfo } from "./contact";

/** Opens the Instagram profile set in the admin panel, and counts the click. Shows nothing until a username is saved. */
export function InstagramLink({ className, label, children }: { className: string; label?: string; children: ReactNode }) {
  const { instagram } = useContactInfo();
  if (!instagram) return null;
  return <a href={instagramProfileUrl(instagram)} target="_blank" rel="noopener noreferrer" aria-label={label} onClick={() => track({ type: "click", product: null, channel: "instagram", page: location.pathname })} className={className}>{children}</a>;
}
