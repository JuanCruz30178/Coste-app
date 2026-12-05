"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/app/actions/auth";

export type SidebarNavItem = { href: string; label: string; tint: "violet" | "brand" | "gold" };

function tintDot(tint: SidebarNavItem["tint"]) {
  if (tint === "violet") return "bg-violet";
  if (tint === "gold") return "bg-gold";
  return "bg-brand";
}

export function DashboardSidebar({
  logoHref,
  items,
  userLabel,
}: {
  logoHref: string;
  items: SidebarNavItem[];
  userLabel: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/dashboard" || href === "/empleados") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const navList = (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              active ? "bg-brand-soft text-brand-2" : "text-ink-2 hover:bg-paper-2 hover:text-ink"
            }`}
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${active ? tintDot(item.tint) : "bg-ink-3/40"}`} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const userBlock = (
    <div className="border-t border-line-soft pt-4">
      <p className="truncate px-3.5 text-xs text-ink-3">{userLabel}</p>
      <form action={logoutAction}>
        <button
          type="submit"
          className="mt-1 w-full rounded-xl px-3.5 py-2 text-left text-sm font-medium text-ink-2 transition hover:bg-paper-2 hover:text-ink"
        >
          Salir
        </button>
      </form>
    </div>
  );

  return (
    <>
      <div className="relative flex items-center justify-center border-b border-line bg-surface px-4 py-3 lg:hidden">
        <Link href={logoHref} className="font-display text-xl text-ink">
          Coste<span className="gradient-text">App</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="absolute right-4 rounded-lg p-2 text-2xl leading-none text-ink-2 hover:bg-paper-2"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <div className="space-y-4 border-b border-line bg-surface px-4 py-4 lg:hidden">
          {navList}
          {userBlock}
        </div>
      )}

      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface px-4 py-6 lg:flex lg:flex-col">
        <Link href={logoHref} className="font-display px-3.5 text-2xl text-ink">
          Coste<span className="gradient-text">App</span>
        </Link>
        <div className="mt-8 flex-1 space-y-1 overflow-y-auto">{navList}</div>
        {userBlock}
      </aside>
    </>
  );
}
