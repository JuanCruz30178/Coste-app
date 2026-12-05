import { NextRequest, NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { getSession } from "@/lib/auth";
import { parseFile, detectFormat } from "@/lib/parse";
import { applyStockReceipt } from "@/lib/inventory";
import { prisma } from "@/lib/db";

const MAX_FILE_BYTES = 25 * 1024 * 1024;

// Give PDF parsing enough room before Vercel's platform cuts the function off
// with a blank (non-JSON) error — see lib/parse/pdf.ts for the internal cap.
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "owner") {
    return NextResponse.json({ ok: false, error: "No autenticado." }, { status: 401 });
  }

  const { blobUrl, fileName } = (await request.json().catch(() => ({}))) as {
    blobUrl?: string;
    fileName?: string;
  };

  if (!blobUrl || !fileName) {
    return NextResponse.json({ ok: false, error: "No se recibió ningún archivo." }, { status: 400 });
  }

  let buffer: Buffer;
  try {
    const fileRes = await fetch(blobUrl, {
      headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` },
    });
    if (!fileRes.ok) throw new Error(`status ${fileRes.status}`);
    buffer = Buffer.from(await fileRes.arrayBuffer());
  } catch {
    return NextResponse.json({ ok: false, error: "No se pudo leer el archivo subido." }, { status: 400 });
  } finally {
    del(blobUrl).catch(() => {});
  }

  if (buffer.length === 0) {
    return NextResponse.json({ ok: false, error: "El archivo está vacío." }, { status: 400 });
  }
  if (buffer.length > MAX_FILE_BYTES) {
    return NextResponse.json(
      { ok: false, error: "El archivo supera el tamaño máximo permitido (25 MB)." },
      { status: 400 },
    );
  }

  const format = detectFormat(fileName) ?? "desconocido";

  try {
    const outcome = await parseFile(fileName, buffer);

    if (!outcome.ok) {
      const saved = await prisma.stockReceipt.create({
        data: { userId: session.businessId, fileName, sourceFormat: format, status: "error", errorMessage: outcome.error },
      });
      return NextResponse.json({ ok: false, stockReceiptId: saved.id, fileName, error: outcome.error });
    }

    const receipt = await applyStockReceipt(session.businessId, fileName, format, outcome.rows);

    return NextResponse.json({
      ok: true,
      stockReceiptId: receipt.id,
      fileName,
      itemCount: outcome.rows.length,
      warning: outcome.warning ?? null,
    });
  } catch (error) {
    console.error("Error processing stock upload:", error);
    return NextResponse.json(
      { ok: false, error: `No se pudo procesar el archivo: ${error instanceof Error ? error.message : "error desconocido"}.` },
      { status: 500 },
    );
  }
}
