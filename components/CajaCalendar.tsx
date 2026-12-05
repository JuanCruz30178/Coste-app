"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatCurrency } from "@/lib/format";

export type CajaCalendarDay = {
  date: string; // YYYY-MM-DD
  total: number;
  ticketCount: number;
  sessionStatus: "open" | "closed" | "none";
};

const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function CajaCalendar({ days, basePath }: { days: CajaCalendarDay[]; basePath: string }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const byDate = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);
  const todayKey = toDateKey(new Date());

  const gridCells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { date: Date | null }[] = [];
    for (let i = 0; i < startOffset; i++) cells.push({ date: null });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(year, month, d) });
    while (cells.length % 7 !== 0) cells.push({ date: null });
    return cells;
  }, [cursor]);

  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          className="rounded-full px-2 py-1 text-ink-2 hover:bg-paper-2"
          aria-label="Mes anterior"
        >
          ←
        </button>
        <p className="font-display text-lg text-ink">
          {MONTH_NAMES[cursor.getMonth()]} {cursor.getFullYear()}
        </p>
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          className="rounded-full px-2 py-1 text-ink-2 hover:bg-paper-2"
          aria-label="Mes siguiente"
        >
          →
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-ink-3">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-1">{w}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {gridCells.map((cell, i) => {
          if (!cell.date) return <div key={i} className="aspect-square" />;
          const key = toDateKey(cell.date);
          const info = byDate.get(key);
          const isToday = key === todayKey;
          const hasData = !!info && (info.ticketCount > 0 || info.sessionStatus !== "none");

          const content = (
            <div
              className={`aspect-square rounded-lg border p-1 text-left text-xs ${
                info?.sessionStatus === "open"
                  ? "border-brand/50 bg-brand-soft"
                  : hasData
                    ? "border-violet/30 bg-violet/5"
                    : "border-line-soft"
              } ${isToday ? "ring-2 ring-brand" : ""} ${hasData ? "cursor-pointer hover:border-brand/60" : ""}`}
            >
              <div className="text-ink-3">{cell.date.getDate()}</div>
              {info && info.ticketCount > 0 && (
                <div className="truncate font-medium text-ink-2">{formatCurrency(info.total)}</div>
              )}
              {info?.sessionStatus === "open" && <div className="truncate text-brand-2">Abierta</div>}
            </div>
          );

          if (!hasData) return <div key={i}>{content}</div>;

          return (
            <Link key={i} href={`${basePath}/dia/${key}`} className="block">
              {content}
            </Link>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-ink-3">Tocá cualquier día para ver las órdenes y cerrar esa caja.</p>
    </div>
  );
}
