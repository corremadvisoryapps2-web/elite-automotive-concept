import Link from "next/link";
export const metadata = { title: "Page not found | Elite Automotive Concepts" };
export default function NotFound() {
  return (
    <main className="wrap flex min-h-dvh flex-col items-center justify-center text-center">
      <Link href="/"><img src="/brand/logo.webp" alt="Elite Automotive Concepts, home" width={710} height={248} className="logo mb-10 w-72" /></Link>
      <h1 className="h-section">We could not find that page</h1>
      <p className="mt-4 max-w-md">The product may have been removed, or the address may be mistyped.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/products" className="btn btn-primary">Browse all products</Link><Link href="/" className="btn btn-outline">Go to homepage</Link></div>
    </main>
  );
}
