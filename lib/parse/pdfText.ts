import { parseLocaleNumber } from "./number";
import type { ParsedRow } from "./types";

const NUMBER_TOKEN = /-?\$?\s?\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{1,2})?\b/g;

/** Best-effort fallback for PDFs with no detectable table borders: one product per line. */
export function parseTextLines(text: string): ParsedRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rows: ParsedRow[] = [];

  for (const line of lines) {
    const matches = [...line.matchAll(NUMBER_TOKEN)];
    if (matches.length < 2) continue;

    const last = matches[matches.length - 1];
    const secondLast = matches[matches.length - 2];

    const price = parseLocaleNumber(last[0]);
    const cost = parseLocaleNumber(secondLast[0]);
    if (price === null || cost === null) continue;

    const name = line.slice(0, secondLast.index).trim().replace(/[-–•.\s]+$/, "");
    if (!name || name.length < 2) continue;
    if (cost <= 0 || price <= 0) continue;

    rows.push({ productName: name, quantity: 1, unitCost: cost, unitPrice: price });
  }

  return rows;
}
