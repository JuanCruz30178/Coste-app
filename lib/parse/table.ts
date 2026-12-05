import { mapColumns, hasUsableColumns, type ColumnMap } from "./columns";
import { parseLocaleNumber } from "./number";
import type { ParseOutcome, ParsedRow } from "./types";

const MAX_HEADER_SEARCH_ROWS = 15;

/**
 * Many real-world lists have a title/subtitle above the actual header row (e.g. a
 * business name or address). Scan the first few rows instead of assuming row 0 is
 * the header: score each candidate by how many columns it maps, then by how many
 * non-empty cells it has — a title row is usually a single long sentence, while a
 * real header row is several short labels.
 */
function findHeaderRow(rows: string[][]): number | null {
  const limit = Math.min(rows.length - 1, MAX_HEADER_SEARCH_ROWS);
  let best: number | null = null;
  let bestScore = -1;

  for (let i = 0; i <= limit; i++) {
    const row = rows[i].map((h) => String(h ?? ""));
    const map = mapColumns(row);
    const matches = [map.name, map.cost, map.price, map.quantity, map.barcode].filter((v) => v !== null).length;
    if (matches === 0) continue;

    const nonEmptyCells = row.filter((c) => c.trim() !== "").length;
    const score = matches * 100 + Math.min(nonEmptyCells, 10);
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }

  return best;
}

/**
 * Falls back to guessing the product-name column when no header matched one of the
 * "name" aliases (e.g. a header literally called "Vino" or "Artículo"). Picks the
 * leftmost unused, mostly-non-numeric column with the highest ratio of distinct
 * values — a name column is usually unique per row, unlike a category column.
 */
function guessNameColumn(dataRows: string[][], columns: ColumnMap): number | null {
  const used = new Set(
    [columns.cost, columns.price, columns.quantity, columns.barcode].filter((v): v is number => v !== null),
  );
  const columnCount = dataRows.reduce((max, row) => Math.max(max, row.length), 0);

  let best: number | null = null;
  let bestRatio = -1;
  for (let col = 0; col < columnCount; col++) {
    if (used.has(col)) continue;
    const values = dataRows.map((row) => String(row[col] ?? "").trim()).filter((v) => v !== "");
    if (values.length === 0) continue;

    const numericCount = values.filter((v) => parseLocaleNumber(v) !== null).length;
    if (numericCount / values.length > 0.5) continue;

    const distinct = new Set(values.map((v) => v.toLowerCase())).size;
    const ratio = distinct / values.length;
    if (ratio > bestRatio) {
      bestRatio = ratio;
      best = col;
    }
  }
  return best;
}

/** Turns a 2D grid into priced line items, auto-detecting the header row and columns. */
export function parseGrid(grid: string[][]): ParseOutcome {
  const rows = grid.filter((row) => row.some((cell) => String(cell ?? "").trim() !== ""));
  if (rows.length < 2) {
    return { ok: false, error: "El archivo no tiene filas de datos debajo del encabezado." };
  }

  const headerRowIndex = findHeaderRow(rows);
  if (headerRowIndex === null) {
    return {
      ok: false,
      error:
        "No pude identificar las columnas de producto, costo y precio de venta. Revisá que el archivo tenga encabezados claros (ej: Producto, Costo, Precio).",
    };
  }

  const headers = rows[headerRowIndex].map((h) => String(h ?? ""));
  const dataRows = rows.slice(headerRowIndex + 1);
  let columns = mapColumns(headers);

  if (columns.name === null) {
    columns = { ...columns, name: guessNameColumn(dataRows, columns) };
  }

  // Supplier price lists often have a single price column (what you pay them —
  // i.e. your cost). When only one of cost/price was found, use it for both: the
  // product gets loaded with a 0% margin instead of a crash, and the owner sets
  // the real sale price per product afterwards.
  let singlePriceColumn: string | null = null;
  if (columns.cost === null && columns.price !== null) {
    singlePriceColumn = headers[columns.price] || "precio";
    columns = { ...columns, cost: columns.price };
  } else if (columns.price === null && columns.cost !== null) {
    singlePriceColumn = headers[columns.cost] || "costo";
    columns = { ...columns, price: columns.cost };
  }

  if (!hasUsableColumns(columns)) {
    return {
      ok: false,
      error:
        "No pude identificar las columnas de producto, costo y precio de venta. Revisá que el archivo tenga encabezados claros (ej: Producto, Costo, Precio).",
    };
  }

  const parsed: ParsedRow[] = [];
  let skipped = 0;

  for (const row of dataRows) {
    const name = String(row[columns.name!] ?? "").trim();
    const cost = parseLocaleNumber(row[columns.cost!]);
    const price = parseLocaleNumber(row[columns.price!]);
    const quantityRaw = columns.quantity !== null ? row[columns.quantity] : undefined;
    const quantity = parseLocaleNumber(quantityRaw) ?? 1;

    if (!name || cost === null || price === null) {
      skipped++;
      continue;
    }

    const barcodeRaw = columns.barcode !== null ? String(row[columns.barcode] ?? "").trim() : "";
    parsed.push({
      productName: name,
      quantity,
      unitCost: cost,
      unitPrice: price,
      barcode: barcodeRaw || undefined,
    });
  }

  if (parsed.length === 0) {
    return { ok: false, error: "No se pudo leer ninguna fila válida de producto/costo/precio." };
  }

  const warnings: string[] = [];
  if (skipped > 0) warnings.push(`Se omitieron ${skipped} fila(s) incompletas o con datos no numéricos.`);
  if (singlePriceColumn) {
    warnings.push(
      `El archivo tenía una sola columna de precio ("${singlePriceColumn}"), así que se usó como costo y como precio de venta por igual (margen 0%). Editá el precio de venta de cada producto en Inventario cuando definas cuánto vas a cobrar.`,
    );
  }

  return { ok: true, rows: parsed, warning: warnings.length > 0 ? warnings.join(" ") : undefined };
}
