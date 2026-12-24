import Link from "next/link";
import { ContactButton } from "./contact";

export function SmartLink({ href, label, className }: { href: string; label: string; className: string }) {
  if (!label || !href) return null;
  if (href === "#contact") return <ContactButton className={className}>{label}</ContactButton>;
  if (href.startsWith("https://")) return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{label}</a>;
  return <Link href={href} className={className}>{label}</Link>;
}
