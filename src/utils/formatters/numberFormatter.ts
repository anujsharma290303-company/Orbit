export function numberFormatter(value: number): string {
  if (value < 1000) return value.toString();

  // Millions
  if (value >= 1_000_000) {
    const millions = Math.floor(value / 100_000) / 10; // truncate 1 decimal
    return Number.isInteger(millions)
      ? `${millions}M`
      : `${millions}M`;
  }

  // Thousands
  const thousands = Math.floor(value / 100) / 10; // truncate
  return Number.isInteger(thousands)
    ? `${thousands}k`
    : `${thousands}k`;
}