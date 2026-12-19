export function isPlaceholder(value: string | null | undefined): boolean {
  return typeof value === "string" && value.trim().startsWith("[");
}

/** Counts unresolved `[Add ...]` placeholder strings anywhere in a document. */
export function countPlaceholders(value: unknown): number {
  if (typeof value === "string") return isPlaceholder(value) ? 1 : 0;
  if (Array.isArray(value)) {
    return value.reduce((total, item) => total + countPlaceholders(item), 0);
  }
  if (value && typeof value === "object") {
    return Object.values(value).reduce(
      (total, item) => total + countPlaceholders(item),
      0,
    );
  }
  return 0;
}
