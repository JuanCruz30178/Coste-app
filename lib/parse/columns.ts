function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

const ALIASES: Record<"name" | "cost" | "price" | "quantity" | "barcode", string[]> = {
  name: ["producto", "descripcion", "item", "nombre", "articulo", "detalle", "concepto", "product", "description"],
  cost: [
    "costo",
    "precio costo",
    "precio de costo",
    "costo unitario",
    "compra",
    "precio compra",
    "cost",
    "unit cost",
  ],
  price: [
    "precio",
    "precio venta",
    "precio de venta",
    "venta",
    "pvp",
    "precio unitario",
    "precio publico",
    "precio lista",
    "price",
    "sale price",
    "unit price",
  ],
  quantity: ["cantidad", "cant", "qty", "unidades", "quantity"],
  barcode: ["codigo de barras", "codigo barras", "cod barras", "ean", "sku", "barcode", "codigo"],
};

export type ColumnMap = {
  name: number | null;
  cost: number | null;
  price: number | null;
  quantity: number | null;
  barcode: number | null;
};

/** Given a header row, find the best-matching column index for name/cost/price/quantity/barcode. */
export function mapColumns(headers: string[]): ColumnMap {
  const normalized = headers.map(normalize);
  const map: ColumnMap = { name: null, cost: null, price: null, quantity: null, barcode: null };

  (Object.keys(ALIASES) as Array<keyof typeof ALIASES>).forEach((key) => {
    const aliases = ALIASES[key];
    let bestIndex: number | null = null;
    let bestScore = -1;
    normalized.forEach((header, index) => {
      if (!header) return;
      const exactIndex = aliases.indexOf(header);
      if (exactIndex !== -1) {
        const score = 100 - exactIndex;
        if (score > bestScore) {
          bestScore = score;
          bestIndex = index;
        }
        return;
      }
      const partial = aliases.some((alias) => header.includes(alias));
      if (partial && bestScore < 10) {
        bestScore = 10;
        bestIndex = index;
      }
    });
    map[key] = bestIndex;
  });

  // cost/price aliases overlap ("precio"); avoid mapping both to the same column.
  if (map.cost !== null && map.cost === map.price) {
    map.cost = null;
  }

  return map;
}

export function hasUsableColumns(map: ColumnMap): boolean {
  return map.name !== null && map.cost !== null && map.price !== null;
}
