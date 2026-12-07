// One format for each kind of value (design.md section 8).
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
export const money = (n: number) => usd.format(n);

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** 14 Mar 2027 */
export function date(iso?: string) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}
/** 14 Mar 2027, 17:00 */
export const dateTime = (iso?: string) => (iso ? `${date(iso)}, ${iso.slice(11, 16)}` : "");
/** 14 to 22 Mar 2027 */
export function dateRange(a?: string, b?: string) {
  if (!a || !b) return date(a ?? b);
  const [ya, ma] = a.split("-").map(Number), [yb, mb] = b.split("-").map(Number);
  if (ya === yb && ma === mb) return `${Number(a.slice(8, 10))} to ${date(b)}`;
  if (ya === yb) return `${Number(a.slice(8, 10))} ${months[ma - 1]} to ${date(b)}`;
  return `${date(a)} to ${date(b)}`;
}
export const nights = (n: number) => `${n} night${n === 1 ? "" : "s"}`;
export const titleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replaceAll("_", " ");
export const time = (hms: string) => hms.slice(0, 5);
/** "Today" for the mockup, matching the provisional data. */
export const TODAY_ISO = "2026-12-07";

/** "1 night", "3 nights". */
export const plural = (n: number, word: string, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
