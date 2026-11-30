export function requireCcRow<Row>(rows: readonly Row[]) {
  const [row] = rows;
  if (rows.length !== 1 || row === undefined) {
    throw new Error("Expected exactly one Command Center row.");
  }
  return row;
}
