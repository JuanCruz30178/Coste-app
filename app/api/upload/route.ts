import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { parseFile, detectFormat } from "@/lib/parse";
import { computeLineItems, computeTotals } from "@/lib/margins";
import { prisma } from "@/lib/db";

// Vercel's serverless functions reject request bodies over ~4.5 MB before this code
// ever runs, so we keep our own limit under that to give a clear message instead.
const MAX_FILE_BYTES = 4 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "owner") {
    return NextResponse.json({ ok: false, error: "No autenticado." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "No se recibió ningún archivo." }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ ok: false, error: "El archivo está vacío." }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { ok: false, error: "El archivo supera el tamaño máximo permitido (4 MB)." },
      { status: 400 },
    );
  }

  const format = detectFormat(file.name) ?? "desconocido";
  const buffer = Buffer.from(await file.arrayBuffer());
  const outcome = await parseFile(file.name, buffer);

  if (!outcome.ok) {
    const saved = await prisma.priceList.create({
      data: {
        userId: session.businessId,
        fileName: file.name,
        sourceFormat: format,
        status: "error",
        errorMessage: outcome.error,
      },
    });
    return NextResponse.json({
      ok: false,
      priceListId: saved.id,
      fileName: file.name,
      error: outcome.error,
    });
  }

  const items = computeLineItems(outcome.rows);
  const totals = computeTotals(items);

  const saved = await prisma.priceList.create({
    data: {
      userId: session.businessId,
      fileName: file.name,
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
    fileName: file.name,
    itemCount: totals.itemCount,
    totalProfit: totals.totalProfit,
    warning: outcome.warning ?? null,
  });
}
