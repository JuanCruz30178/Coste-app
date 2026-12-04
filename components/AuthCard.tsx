import Link from "next/link";
import type { ReactNode } from "react";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
  secondaryFooter,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
  secondaryFooter?: ReactNode;
}) {
  return (
    <main className="gradient-mesh flex min-h-screen items-center justify-center px-6 py-16">
      <div className="relative w-full max-w-sm">
        <Link href="/" className="font-display text-2xl text-ink">
          Coste<span className="gradient-text">App</span>
        </Link>
        <h1 className="font-display mt-8 text-3xl text-ink">{title}</h1>
        <p className="mt-2 text-sm text-ink-3">{subtitle}</p>
        <div className="mt-8 rounded-2xl border border-line bg-surface p-6 shadow-sm">{children}</div>
        <p className="mt-6 text-center text-sm text-ink-3">{footer}</p>
        {secondaryFooter && <p className="mt-2 text-center text-sm text-ink-3">{secondaryFooter}</p>}
      </div>
    </main>
  );
}
