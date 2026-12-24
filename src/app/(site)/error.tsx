"use client";
export default function SiteError({ reset }: { reset: () => void }) {
  return (
    <div className="wrap flex flex-col items-center py-28 text-center">
      <h1 className="h-section">This page could not load</h1>
      <p className="mt-4 max-w-md">Please check your connection and try again. If it keeps happening, contact our team.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-8">Try again</button>
    </div>
  );
}
