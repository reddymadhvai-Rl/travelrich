import { useSyncExternalStore } from "react";

/* Tiny external store factory – lets a DataPage (Master Data screens) and other
   forms (e.g. the Vehicle form) share the same list of records. */
export function createStore(seed) {
  let state = seed;
  const subs = new Set();
  return {
    get: () => state,
    set: (next) => { state = typeof next === "function" ? next(state) : next; subs.forEach((f) => f()); },
    subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
  };
}

export function useStore(store) {
  return useSyncExternalStore(store.subscribe, store.get);
}

/* ---------- Master data ---------- */
/* filled from POST /admin/branches/list (see redux/branchesSlice.js) */
export const branchStore = createStore([]);

/* filled from the API (see masterApi.js loadMasters + the Fuel Types / Vehicle Category pages) */
export const fuelTypeStore = createStore([]);
export const categoryStore = createStore([]);

/* active names only – used by dropdowns elsewhere in the app */
const activeNames = (rows) => rows.filter((r) => r.status !== "Inactive").map((r) => r.name);
export const useBranches = () => activeNames(useStore(branchStore));
export const useFuelTypes = () => activeNames(useStore(fuelTypeStore));
export const useCategories = () => activeNames(useStore(categoryStore));
