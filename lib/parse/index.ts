import { parseCsv } from "./csv";
import { parseXlsx } from "./xlsx";
import { parsePdf } from "./pdf";
import type { ParseOutcome } from "./types";

export type SourceFormat = "csv" | "xlsx" | "pdf";

export function detectFormat(fileName: string): SourceFormat | null {
  const ext = fileName.toLowerCase().split(".").pop();
  if (ext === "csv") return "csv";
  if (ext === "xlsx") return "xlsx";
  if (ext === "pdf") return "pdf";
  return null;
}

export async function parseFile(fileName: string, buffer: Buffer): Promise<ParseOutcome> {
  const format = detectFormat(fileName);

  if (format === "csv") return parseCsv(buffer.toString("utf-8"));
  if (format === "xlsx") return parseXlsx(buffer);
  if (format === "pdf") return parsePdf(buffer);

  if (fileName.toLowerCase().endsWith(".xls")) {
    return {
      ok: false,
      error: "El formato .xls (Excel antiguo) no está soportado todavía. Guardalo como .xlsx y volvé a subirlo.",
    };
  }
  if (fileName.toLowerCase().match(/\.docx?$/)) {
    return {
      ok: false,
      error: "Los archivos de Word todavía no están soportados. Por ahora usá Excel (.xlsx), CSV o PDF.",
    };
  }

  return { ok: false, error: "Formato de archivo no reconocido." };
}

export type { ParseOutcome, ParsedRow } from "./types";
