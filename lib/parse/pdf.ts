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

// Vercel kills the whole function (with a blank, non-JSON response) once its own
// time limit hits — this internal cap fires first so we can return a real error
// message instead, for PDFs that are too slow/complex to parse in time.
const PARSE_TIMEOUT_MS = 45_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("pdf-parse-timeout")), ms)),
  ]);
}

export async function parsePdf(buffer: Buffer): Promise<ParseOutcome> {
  const parser = new PDFParse({ data: buffer });

  try {
    const tableResult = await withTimeout(parser.getTable(), PARSE_TIMEOUT_MS);
    for (const table of tableResult.mergedTables ?? []) {
      const outcome = parseGrid(table);
      if (outcome.ok) return outcome;
    }

    const textResult = await withTimeout(parser.getText(), PARSE_TIMEOUT_MS);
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
    const timedOut = err instanceof Error && err.message === "pdf-parse-timeout";
    return {
      ok: false,
      error: timedOut
        ? "El PDF tardó demasiado en procesarse. Probá exportarlo como Excel o CSV, o dividirlo en archivos más chicos."
        : "No se pudo leer el archivo PDF.",
    };
  } finally {
    await parser.destroy().catch(() => {});
  }
}
