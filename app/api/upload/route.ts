import { NextRequest, NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { getSession } from "@/lib/auth";
import { parseFile, detectFormat } from "@/lib/parse";
import { computeLineItems, computeTotals } from "@/lib/margins";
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
      const saved = await prisma.priceList.create({
        data: {
          userId: session.businessId,
          fileName,
          sourceFormat: format,
          status: "error",
          errorMessage: outcome.error,
        },
      });
      return NextResponse.json({
        ok: false,
        priceListId: saved.id,
        fileName,
        error: outcome.error,
      });
    }

    const items = computeLineItems(outcome.rows);
    const totals = computeTotals(items);

    const saved = await prisma.priceList.create({
      data: {
        userId: session.businessId,
        fileName,
        sourceFormat: format,
        status: "processed",
        errorMessage: outcome.warning ?? null,
        totalCost: totals.totalCost,
        totalRevenue: totals.totalRevenue,
        totalProfit: totals.totalProfit,
        marginPercent: totals.marginPercent,
        itemCount: totals.itemCount,
        items: {
          create: items.map((item) => ({
            rowIndex: item.rowIndex,
            productName: item.productName,
            quantity: item.quantity,
            unitCost: item.unitCost,
            unitPrice: item.unitPrice,
            lineCost: item.lineCost,
            lineRevenue: item.lineRevenue,
            lineProfit: item.lineProfit,
            marginPercent: item.marginPercent,
          })),
        },
      },
    });

    return NextResponse.json({
      ok: true,
      priceListId: saved.id,
      fileName,
      itemCount: totals.itemCount,
      totalProfit: totals.totalProfit,
      warning: outcome.warning ?? null,
    });
  } catch (error) {
    console.error("Error processing price list upload:", error);
    return NextResponse.json(
      { ok: false, error: `No se pudo procesar el archivo: ${error instanceof Error ? error.message : "error desconocido"}.` },
      { status: 500 },
    );
  }
}
