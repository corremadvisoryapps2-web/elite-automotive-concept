export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-linear-to-b from-metallic/25 to-midnight p-5">
      <div className="w-full max-w-md">
        <img src="/brand/logo.webp" alt="Elite Automotive Concepts" width={710} height={248} className="logo mx-auto mb-6 w-64" />
        <div className="card p-6 sm:p-8">{children}</div>
      </div>
    </main>
  );
}
