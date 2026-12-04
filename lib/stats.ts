import { prisma } from "@/lib/db";
import { roundMoney } from "@/lib/parse/number";

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function monthKey(d: Date): string {
  return d.toISOString().slice(0, 7);
}

export type DailyPoint = { key: string; label: string; revenue: number };
export type MonthlyPoint = { key: string; label: string; revenue: number };
export type TopProduct = { id: string; name: string; quantity: number; revenue: number };

const DAY_LABEL = new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit" });
const MONTH_LABEL = new Intl.DateTimeFormat("es-AR", { month: "short", year: "2-digit" });

export async function getDailySales(userId: string, days = 14): Promise<DailyPoint[]> {
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const sales = await prisma.sale.findMany({
    where: { userId, createdAt: { gte: since } },
    select: { createdAt: true, quantity: true, unitPrice: true },
  });

  const buckets = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    buckets.set(dayKey(d), 0);
  }
  for (const sale of sales) {
    const key = dayKey(sale.createdAt);
    const revenue = sale.quantity.toNumber() * sale.unitPrice.toNumber();
    buckets.set(key, (buckets.get(key) ?? 0) + revenue);
  }

  return [...buckets.entries()].map(([key, revenue]) => ({
    key,
    label: DAY_LABEL.format(new Date(key)),
    revenue: roundMoney(revenue),
  }));
}

export async function getMonthlySales(userId: string, months = 6): Promise<MonthlyPoint[]> {
  const since = new Date();
  since.setMonth(since.getMonth() - (months - 1), 1);
  since.setHours(0, 0, 0, 0);

  const sales = await prisma.sale.findMany({
    where: { userId, createdAt: { gte: since } },
    select: { createdAt: true, quantity: true, unitPrice: true },
  });

  const buckets = new Map<string, number>();
  for (let i = 0; i < months; i++) {
    const d = new Date(since);
    d.setMonth(d.getMonth() + i);
    buckets.set(monthKey(d), 0);
  }
  for (const sale of sales) {
    const key = monthKey(sale.createdAt);
    if (!buckets.has(key)) continue;
    const revenue = sale.quantity.toNumber() * sale.unitPrice.toNumber();
    buckets.set(key, (buckets.get(key) ?? 0) + revenue);
  }

  return [...buckets.entries()].map(([key, revenue]) => ({
    key,
    label: MONTH_LABEL.format(new Date(`${key}-01`)),
    revenue: roundMoney(revenue),
  }));
}

export async function getTopProducts(userId: string, limit = 5): Promise<TopProduct[]> {
  const products = await prisma.product.findMany({
    where: { userId, totalSold: { gt: 0 } },
    orderBy: { totalSold: "desc" },
    take: limit,
  });
  return products.map((p) => ({
    id: p.id,
    name: p.name,
    quantity: p.totalSold.toNumber(),
    revenue: p.totalSaleRevenue.toNumber(),
  }));
}

export type PeriodTotals = { revenue: number; profit: number; unitsSold: number };

export async function getPeriodTotals(userId: string, days = 30): Promise<PeriodTotals> {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const sales = await prisma.sale.findMany({
    where: { userId, createdAt: { gte: since } },
    select: { quantity: true, unitPrice: true, profit: true },
  });

  const revenue = sales.reduce((sum, s) => sum + s.quantity.toNumber() * s.unitPrice.toNumber(), 0);
  const profit = sales.reduce((sum, s) => sum + s.profit.toNumber(), 0);
  const unitsSold = sales.reduce((sum, s) => sum + s.quantity.toNumber(), 0);

  return { revenue: roundMoney(revenue), profit: roundMoney(profit), unitsSold: roundMoney(unitsSold) };
}
