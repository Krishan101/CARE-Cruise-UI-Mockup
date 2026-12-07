// Editable in-memory store for the mockup. Screens mutate the arrays in src/mock/data.ts through `mutate`,
// and every component that calls `useDb()` re-renders. Rules in src/lib read the same arrays, so a new trip
// immediately counts for the overlap check, a new booking locks a ship, and so on.
// Changes live until the page reloads. The real app replaces this with API calls.
import { useSyncExternalStore } from "react";
import * as db from "./data";

let version = 0;
const subscribers = new Set<() => void>();

export function mutate(fn: () => void) {
  fn();
  version++;
  subscribers.forEach((s) => s());
}

/** Subscribe a component to data changes. Returns a number that changes on every mutation. */
export function useDb() {
  return useSyncExternalStore((cb) => { subscribers.add(cb); return () => subscribers.delete(cb); }, () => version);
}

export function nextId<T>(rows: T[], key: keyof T): number {
  return rows.reduce((m, r) => Math.max(m, Number(r[key]) || 0), 0) + 1;
}

/** Remove every row matching the predicate, in place. */
export function removeWhere<T>(rows: T[], pred: (r: T) => boolean) {
  for (let i = rows.length - 1; i >= 0; i--) if (pred(rows[i])) rows.splice(i, 1);
}

/** Copy of every table (rows shallow-copied), for undo. */
export type Snapshot = Map<unknown[], unknown[]>;
export function snapshot(): Snapshot {
  const snap: Snapshot = new Map();
  for (const v of Object.values(db)) if (Array.isArray(v)) snap.set(v, v.map((r) => (r && typeof r === "object" ? { ...r } : r)));
  return snap;
}
/** Put every table back as it was in the snapshot. */
export function restore(snap: Snapshot) {
  mutate(() => { for (const [arr, rows] of snap) arr.splice(0, arr.length, ...rows.map((r) => (r && typeof r === "object" ? { ...(r as object) } : r))); });
}
