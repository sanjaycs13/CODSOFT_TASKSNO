export const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
export const fmtDate = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 10) : "-");
export const classLabel = (c: { name: string; section: string }) => `${c.name}-${c.section}`;
export const toNumber = (v: { toString(): string } | number | null | undefined) => (v == null ? 0 : Number(v.toString()));
export const todayISO = () => new Date().toISOString().slice(0, 10);
export const isISODate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
export const parseISODate = (s: string) => new Date(`${s}T00:00:00.000Z`);
export const dateParam = (v: string | string[] | undefined) => {
  const s = first(v);
  return isISODate(s) ? parseISODate(s) : undefined;
};
