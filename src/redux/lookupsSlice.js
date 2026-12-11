import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api.js";
import { LIST_BODY } from "../masterApi.js";

/* Dropdown data that lives in its own table. state key -> API path:  POST /admin/<path>/list -> { data: [{ id, name }] }
   (driver statuses are served at /admin/driverStatus/list – singular) */
export const LOOKUPS = {
  licenseTypes: "licenseTypes",
  salaryTypes: "salaryTypes",
  companyTypes: "companyTypes",
  driverStatuses: "driverStatus",
};

/* items -> { names, idOf } for a select field:  const { names, idOf } = lookupOf(items) */
export const lookupOf = (items = []) => ({ names: items.map((x) => x.name), idOf: (n) => items.find((x) => x.name === n)?.id });

/* Loads every lookup in parallel; one failing list does not block the others. */
export const fetchLookups = createAsyncThunk("lookups/fetch", async () => {
  const out = {};
  await Promise.allSettled(Object.entries(LOOKUPS).map(async ([key, path]) => {
    const { data } = await api.post(`/admin/${path}/list`, LIST_BODY);
    out[key] = (Array.isArray(data) ? data : data.data || []).filter((x) => x.status !== false);
  }));
  return out;
});

const lookupsSlice = createSlice({
  name: "lookups",
  initialState: { licenseTypes: [], salaryTypes: [], companyTypes: [], driverStatuses: [], loaded: false, loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchLookups.pending, (s) => { s.loading = true; })
      .addCase(fetchLookups.fulfilled, (s, { payload }) => { s.loading = false; s.loaded = true; Object.assign(s, payload); })
      .addCase(fetchLookups.rejected, (s) => { s.loading = false; });
  },
});

export default lookupsSlice.reducer;
