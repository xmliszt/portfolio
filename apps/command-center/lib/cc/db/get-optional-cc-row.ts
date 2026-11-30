export function getOptionalCcRow<Row>(rows: readonly Row[]) {
  if (rows.length > 1) {
    throw new Error("Expected at most one Command Center row.");
  }
  return rows.at(0) ?? null;
}
