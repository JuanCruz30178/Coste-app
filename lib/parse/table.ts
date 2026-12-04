import { mapColumns, hasUsableColumns } from "./columns";
import { parseLocaleNumber } from "./number";
import type { ParseOutcome, ParsedRow } from "./types";

/** Turns a 2D grid (first row = headers) into priced line items. */
export function parseGrid(grid: string[][]): ParseOutcome {
  const rows = grid.filter((row) => row.some((cell) => String(cell ?? "").trim() !== ""));
  if (rows.length < 2) {
    return { ok: false, error: "El archivo no tiene filas de datos debajo del encabezado." };
  }

  const headers = rows[0].map((h) => String(h ?? ""));
  const columns = mapColumns(headers);

  if (!hasUsableColumns(columns)) {
    return {
      ok: false,
      error:
        "No pude identificar las columnas de producto, costo y precio de venta. Revisá que el archivo tenga encabezados claros (ej: Producto, Costo, Precio).",
    };
  }

  const parsed: ParsedRow[] = [];
  let skipped = 0;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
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

  const warning =
    skipped > 0 ? `Se omitieron ${skipped} fila(s) incompletas o con datos no numéricos.` : undefined;

  return { ok: true, rows: parsed, warning };
}
