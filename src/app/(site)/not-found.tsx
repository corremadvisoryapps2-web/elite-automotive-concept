import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap flex flex-col items-center py-28 text-center">
      <h1 className="h-section">We could not find that page</h1>
      <div className="chevron my-6" aria-hidden="true" />
      <p className="max-w-md">The product may have been removed, or the address may be mistyped.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/products" className="btn btn-primary">Browse all products</Link><Link href="/" className="btn btn-outline">Go to homepage</Link></div>
    </div>
  );
}
