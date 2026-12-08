import Link from "next/link";

export default function NotFound() {
  return (
    <div className="border border-line bg-white p-8 text-center">
      <h1 className="font-display text-2xl font-bold text-navy">Page not found</h1>
      <p className="mt-2 text-sm text-muted">This page does not exist in LocalVolume.</p>
      <p className="mt-4 text-sm">
        <Link href="/search" className="font-semibold text-accent hover:underline">Go to Keyword Search →</Link>
      </p>
    </div>
  );
}
