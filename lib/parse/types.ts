export type ParsedRow = {
  productName: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
  barcode?: string;
};

export type ParseOutcome =
  | { ok: true; rows: ParsedRow[]; warning?: string }
  | { ok: false; error: string };
