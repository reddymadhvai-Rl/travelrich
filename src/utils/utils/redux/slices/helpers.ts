/* small helpers used by slices that translate the NAMES held by forms into API ids */
export const sameName = (a: any, b: any) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
export const nameById = (rows: any[], id: any, key: string) => rows.find((r) => String(r.id) === String(id))?.[key] || "";
/* loads the lists that are not loaded yet.  lookups: { storeKey: getAllThunk } */
export const ensureLoaded = async (dispatch: any, getState: any, lookups: Record<string, () => any>) => {
    await Promise.all(Object.entries(lookups).map(([key, getAll]) => !getState()[key].loaded && dispatch(getAll())));
};
