import Papa from "papaparse";
import { parseGrid } from "./table";
import type { ParseOutcome } from "./types";

export function parseCsv(text: string): ParseOutcome {
  const result = Papa.parse<string[]>(text, {
    skipEmptyLines: true,
  });

  if (result.errors?.length) {
    const fatal = result.errors.find((e) => e.type !== "FieldMismatch");
    if (fatal) {
      return { ok: false, error: `No se pudo leer el CSV: ${fatal.message}` };
    }
  }

  return parseGrid(result.data);
}
