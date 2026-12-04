import ExcelJS from "exceljs";
import { parseGrid } from "./table";
import type { ParseOutcome } from "./types";

function cellToString(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") {
    if (value instanceof Date) return value.toISOString();
    if ("text" in value && typeof (value as { text?: unknown }).text === "string") {
      return (value as { text: string }).text;
    }
    if ("result" in value) {
      const result = (value as { result?: unknown }).result;
      return result === null || result === undefined ? "" : String(result);
    }
    if ("richText" in value && Array.isArray((value as { richText?: unknown }).richText)) {
      return (value as { richText: { text: string }[] }).richText.map((r) => r.text).join("");
    }
    return "";
  }
  return String(value);
}

export async function parseXlsx(buffer: Buffer): Promise<ParseOutcome> {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer as unknown as ArrayBuffer);
  } catch {
    return {
      ok: false,
      error: "No se pudo abrir el archivo de Excel. Asegurate de que sea un .xlsx válido.",
    };
  }

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    return { ok: false, error: "El archivo de Excel no tiene hojas con datos." };
  }

  const grid: string[][] = [];
  worksheet.eachRow({ includeEmpty: false }, (row) => {
    const values = row.values as ExcelJS.CellValue[];
    const cells = values.slice(1).map(cellToString);
    grid.push(cells);
  });

  return parseGrid(grid);
}
