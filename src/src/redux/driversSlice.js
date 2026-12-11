import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api.js";
import { LIST_BODY, asRow, toFormData } from "../masterApi.js";

const errMsg = (err, fallback) => { const m = err.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || fallback; };

/* API row -> table row (status boolean -> "Active"/"Inactive") */
const toRow = (r) => asRow(r);

/* POST /admin/drivers/list -> { data: [...] } */
export const fetchDrivers = createAsyncThunk("drivers/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/drivers/list", LIST_BODY);
    return (data.data || []).map(toRow);
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not load drivers"));
  }
});

/* POST /admin/drivers/create  (multipart/form-data) */
export const createDriver = createAsyncThunk("drivers/create", async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/drivers/create", toFormData(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not add driver"));
  }
});

/* PUT /admin/drivers/update/:id  (multipart/form-data) */
export const updateDriver = createAsyncThunk("drivers/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/admin/drivers/update/${id}`, toFormData(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not update driver"));
  }
});

/* DELETE /admin/drivers/delete/:id */
export const deleteDriver = createAsyncThunk("drivers/delete", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/admin/drivers/delete/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not delete driver"));
  }
});

const driversSlice = createSlice({
  name: "drivers",
  initialState: { list: [], loading: false, saving: false, error: "" },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchDrivers.pending, (s) => { s.loading = true; s.error = ""; })
      .addCase(fetchDrivers.fulfilled, (s, { payload }) => { s.loading = false; s.list = payload; })
      .addCase(fetchDrivers.rejected, (s, { payload }) => { s.loading = false; s.error = payload || "Could not load drivers"; });
    [createDriver, updateDriver].forEach((t) =>
      b.addCase(t.pending, (s) => { s.saving = true; })
        .addCase(t.fulfilled, (s) => { s.saving = false; })
        .addCase(t.rejected, (s) => { s.saving = false; }));
  },
});

export default driversSlice.reducer;
