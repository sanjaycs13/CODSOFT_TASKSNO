export const PAGE_SIZE = 10;

export function parsePage(v: string | undefined) {
  const n = Number.parseInt(v ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

export function pagesFor(total: number) {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}
