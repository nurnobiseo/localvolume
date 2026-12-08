import Link from "next/link";

export default function AuthShell({ title, sub, children }: {
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md">
      <div className="border border-line bg-white p-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="inline-block h-3 w-3 bg-accent" aria-hidden />
          <span className="font-display text-lg font-bold text-navy">LocalVolume</span>
        </Link>
        <h1 className="mt-4 font-display text-xl font-bold text-navy">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
        <div className="mt-5">{children}</div>
      </div>
      <p className="mt-3 text-center text-[13px] text-muted">
        <Link href="/" className="font-semibold text-navy hover:underline">← Back to keyword search</Link>
        {" · "}Search works without an account.
      </p>
    </div>
  );
}
