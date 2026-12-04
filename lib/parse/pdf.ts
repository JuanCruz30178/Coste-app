import path from "node:path";
import { PDFParse } from "pdf-parse";
import { parseGrid } from "./table";
import { parseTextLines } from "./pdfText";
import type { ParseOutcome } from "./types";

// pdfjs-dist (used internally by pdf-parse) tries to spin up a worker via a
// dynamically-resolved path, which Next's bundler can't locate at build time.
// Building the path at runtime (instead of a static require/import) keeps the
// bundler from trying to resolve it, and points the worker at the real file.
PDFParse.setWorker(
  path.join(process.cwd(), "node_modules/pdf-parse/dist/pdf-parse/cjs/pdf.worker.mjs"),
);

export async function parsePdf(buffer: Buffer): Promise<ParseOutcome> {
  const parser = new PDFParse({ data: buffer });

  try {
    const tableResult = await parser.getTable();
    for (const table of tableResult.mergedTables ?? []) {
      const outcome = parseGrid(table);
      if (outcome.ok) return outcome;
    }

    const textResult = await parser.getText();
    const rows = parseTextLines(textResult.text);
    if (rows.length > 0) {
      return {
        ok: true,
        rows,
        warning:
          "El PDF no tenía una tabla con bordes detectable: los productos se identificaron por texto y conviene revisarlos antes de confiar en el resultado.",
      };
    }

    return {
      ok: false,
      error:
        "No se pudo extraer una tabla ni líneas de producto/costo/precio del PDF. Probá exportarlo como Excel o CSV.",
    };
  } catch (err) {
    console.error("[parsePdf] failed:", err);
    return { ok: false, error: "No se pudo leer el archivo PDF." };
  } finally {
    await parser.destroy();
  }
}
