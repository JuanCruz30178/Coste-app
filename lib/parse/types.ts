export type ParsedRow = {
  productName: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
};

export type ParseOutcome =
  | { ok: true; rows: ParsedRow[]; warning?: string }
  | { ok: false; error: string };
