import { roundMoney } from "./parse/number";
import type { ParsedRow } from "./parse/types";

export type ComputedLineItem = ParsedRow & {
  rowIndex: number;
  lineCost: number;
  lineRevenue: number;
  lineProfit: number;
  marginPercent: number;
};

export type ComputedTotals = {
  totalCost: number;
  totalRevenue: number;
  totalProfit: number;
  marginPercent: number;
  itemCount: number;
};

export function computeLineItems(rows: ParsedRow[]): ComputedLineItem[] {
  return rows.map((row, index) => {
    const lineCost = roundMoney(row.unitCost * row.quantity);
    const lineRevenue = roundMoney(row.unitPrice * row.quantity);
    const lineProfit = roundMoney(lineRevenue - lineCost);
    const marginPercent = lineRevenue !== 0 ? roundMoney((lineProfit / lineRevenue) * 100) : 0;
    return { ...row, rowIndex: index, lineCost, lineRevenue, lineProfit, marginPercent };
  });
}

export function computeTotals(items: ComputedLineItem[]): ComputedTotals {
  const totalCost = roundMoney(items.reduce((sum, i) => sum + i.lineCost, 0));
  const totalRevenue = roundMoney(items.reduce((sum, i) => sum + i.lineRevenue, 0));
  const totalProfit = roundMoney(totalRevenue - totalCost);
  const marginPercent = totalRevenue !== 0 ? roundMoney((totalProfit / totalRevenue) * 100) : 0;
  return { totalCost, totalRevenue, totalProfit, marginPercent, itemCount: items.length };
}
