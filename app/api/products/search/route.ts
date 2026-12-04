import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findProductByBarcode, searchProducts } from "@/lib/inventory";

function serialize(product: {
  id: string;
  name: string;
  barcode: string | null;
  currentStock: { toNumber: () => number };
  lastUnitPrice: { toNumber: () => number };
}) {
  return {
    id: product.id,
    name: product.name,
    barcode: product.barcode,
    currentStock: product.currentStock.toNumber(),
    lastUnitPrice: product.lastUnitPrice.toNumber(),
  };
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "owner") {
    return NextResponse.json({ ok: false, error: "No autenticado." }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const barcode = searchParams.get("barcode")?.trim();
  const q = searchParams.get("q")?.trim();

  if (barcode) {
    const product = await findProductByBarcode(session.businessId, barcode);
    return NextResponse.json({ ok: true, products: product ? [serialize(product)] : [] });
  }

  if (q) {
    const products = await searchProducts(session.businessId, q);
    return NextResponse.json({ ok: true, products: products.map(serialize) });
  }

  return NextResponse.json({ ok: true, products: [] });
}
