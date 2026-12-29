import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { apiError } from "../api/masterApi";

/* Shared list + create / update / delete logic. Every page has its OWN slice file that calls this.
   State shape: { items, loaded, fetching, saving, busyId, error }  (used by <DataPage master="..." />)
   opts.prepare(form, thunkApi) -> form sent to the API
   opts.complete(rows, thunkApi) -> rows shown on screen */
const initialState = {
  items: [] as any[],
  loaded: false,   // list has been loaded at least once
  fetching: false, // list is loading
  saving: false,   // add / update in progress
  busyId: null as number | string | null, // row being deleted
  error: "",
};

export function createCrudSlice(name: string, api: any, label: string, opts: any = {}) {
  const thunk = (action: string, run: (arg: any, t: any) => Promise<any>, fallback: string) =>
    createAsyncThunk<any, any, { rejectValue: string }>(`master/${name}/${action}`, async (arg, t) => {
      try {
        return await run(arg, t);
      } catch (error: any) {
        /* errors thrown by prepare() have no server response – show their own message */
        return t.rejectWithValue(!error?.response && opts.prepare && error?.message ? error.message : apiError(error, fallback));
      }
    });
  const prepare = async (form: any, t: any) => (opts.prepare ? opts.prepare(form, t) : form);

  const fetchAll = thunk("fetchAll", async (_, t) => {
    const rows = await api.list();
    return opts.complete ? opts.complete(rows, t) : rows;
  }, `Failed to load ${label}`);
  const reloadAfter = async (res: any, t: any) => { await t.dispatch(fetchAll(undefined)); return res; };
  const create = thunk("create", async (form, t) => reloadAfter(await api.create(await prepare(form, t)), t), "Could not save");
  const update = thunk("update", async ({ id, form }, t) => reloadAfter(await api.update(id, await prepare(form, t)), t), "Could not update");
  const remove = thunk("delete", async (id, t) => reloadAfter(await api.remove(id), t), "Could not delete");

  const slice = createSlice({
    name: `master_${name}`,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchAll.pending, (s) => { s.fetching = true; s.error = ""; })
        .addCase(fetchAll.fulfilled, (s, a) => { s.fetching = false; s.loaded = true; s.items = a.payload; })
        .addCase(fetchAll.rejected, (s, a) => { s.fetching = false; s.error = a.payload || a.error.message || `Failed to load ${label}`; })
        .addCase(create.pending, (s) => { s.saving = true; })
        .addCase(create.fulfilled, (s) => { s.saving = false; })
        .addCase(create.rejected, (s) => { s.saving = false; })
        .addCase(update.pending, (s) => { s.saving = true; })
        .addCase(update.fulfilled, (s) => { s.saving = false; })
        .addCase(update.rejected, (s) => { s.saving = false; })
        .addCase(remove.pending, (s, a) => { s.busyId = a.meta.arg; })
        .addCase(remove.fulfilled, (s) => { s.busyId = null; })
        .addCase(remove.rejected, (s) => { s.busyId = null; });
    },
  });

  return { reducer: slice.reducer, actions: { fetchAll, create, update, remove } };
}

/* one-off actions (approve, reject, getById ...) */
export const apiThunk = <Arg,>(type: string, run: (arg: Arg, t: any) => Promise<any>, fallback: string) =>
  createAsyncThunk<any, Arg, { rejectValue: string }>(type, async (arg, t) => {
    try { return await run(arg, t); }
    catch (e) { return t.rejectWithValue(apiError(e, fallback)); }
  });

/* helpers to translate the NAMES held by forms into the ids the API wants */
export const sameName = (a: any, b: any) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
export const nameById = (rows: any[], id: any, key: string) => rows.find((r) => String(r.id) === String(id))?.[key] || "";
/* loads the master lists (if needed) and returns state.master */
export const ensureLoaded = async (t: any, lookups: Record<string, any>) => {
  await Promise.all(Object.entries(lookups).map(([n, m]) => !t.getState().master[n].loaded && t.dispatch(m.actions.fetchAll(undefined))));
  return t.getState().master;
};
