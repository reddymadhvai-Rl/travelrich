import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api.js";
import { fuelTypeStore } from "../masterStore.js";
import { LIST_BODY, asRow, clean } from "../masterApi.js";

const errMsg = (err, fallback) => { const m = err.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || fallback; };

/* POST /admin/fuelTypes/list -> { data: [...] }. Also feeds fuelTypeStore so the Vehicle form dropdown stays in sync. */
export const fetchFuelTypes = createAsyncThunk("fuelTypes/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/fuelTypes/list", LIST_BODY);
    const rows = (data.data || []).map(asRow);
    fuelTypeStore.set(rows);
    return rows;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not load fuel types"));
  }
});

/* POST /admin/fuelTypes/create  { name, description, status } */
export const createFuelType = createAsyncThunk("fuelTypes/create", async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/fuelTypes/create", clean(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not add fuel type"));
  }
});

/* PUT /admin/fuelTypes/update/:id */
export const updateFuelType = createAsyncThunk("fuelTypes/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/admin/fuelTypes/update/${id}`, clean(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not update fuel type"));
  }
});

/* DELETE /admin/fuelTypes/delete/:id */
export const deleteFuelType = createAsyncThunk("fuelTypes/delete", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/admin/fuelTypes/delete/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not delete fuel type"));
  }
});

const fuelTypesSlice = createSlice({
  name: "fuelTypes",
  initialState: { list: [], loading: false, saving: false, error: "" },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchFuelTypes.pending, (s) => { s.loading = true; s.error = ""; })
      .addCase(fetchFuelTypes.fulfilled, (s, { payload }) => { s.loading = false; s.list = payload; })
      .addCase(fetchFuelTypes.rejected, (s, { payload }) => { s.loading = false; s.error = payload || "Could not load fuel types"; });
    [createFuelType, updateFuelType].forEach((t) =>
      b.addCase(t.pending, (s) => { s.saving = true; })
        .addCase(t.fulfilled, (s) => { s.saving = false; })
        .addCase(t.rejected, (s) => { s.saving = false; }));
  },
});

export default fuelTypesSlice.reducer;
