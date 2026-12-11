import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api.js";
import { categoryStore } from "../masterStore.js";
import { LIST_BODY, asRow, clean } from "../masterApi.js";

const errMsg = (err, fallback) => { const m = err.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || fallback; };

/* POST /admin/vehicleCategory/list -> { data: [...] }. Also feeds categoryStore so the Vehicle form dropdown stays in sync. */
export const fetchVehicleCategories = createAsyncThunk("vehicleCategories/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/vehicleCategory/list", LIST_BODY);
    const rows = (data.data || []).map(asRow);
    categoryStore.set(rows);
    return rows;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not load vehicle categories"));
  }
});

/* POST /admin/vehicleCategory/create  { name, description, status } */
export const createVehicleCategory = createAsyncThunk("vehicleCategories/create", async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/vehicleCategory/create", clean(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not add vehicle category"));
  }
});

/* PUT /admin/vehicleCategory/update/:id */
export const updateVehicleCategory = createAsyncThunk("vehicleCategories/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/admin/vehicleCategory/update/${id}`, clean(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not update vehicle category"));
  }
});

/* DELETE /admin/vehicleCategory/delete/:id */
export const deleteVehicleCategory = createAsyncThunk("vehicleCategories/delete", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/admin/vehicleCategory/delete/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not delete vehicle category"));
  }
});

const vehicleCategoriesSlice = createSlice({
  name: "vehicleCategories",
  initialState: { list: [], loading: false, saving: false, error: "" },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchVehicleCategories.pending, (s) => { s.loading = true; s.error = ""; })
      .addCase(fetchVehicleCategories.fulfilled, (s, { payload }) => { s.loading = false; s.list = payload; })
      .addCase(fetchVehicleCategories.rejected, (s, { payload }) => { s.loading = false; s.error = payload || "Could not load vehicle categories"; });
    [createVehicleCategory, updateVehicleCategory].forEach((t) =>
      b.addCase(t.pending, (s) => { s.saving = true; })
        .addCase(t.fulfilled, (s) => { s.saving = false; })
        .addCase(t.rejected, (s) => { s.saving = false; }));
  },
});

export default vehicleCategoriesSlice.reducer;
