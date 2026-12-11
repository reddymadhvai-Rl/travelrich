import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api.js";

const errMsg = (err, fallback) => { const m = err.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || fallback; };

/* POST /admin/states/list  -> { data: [...], total, page, limit, totalPages }
   We ask for a large page and let the table paginate / search on the client. */
export const fetchStates = createAsyncThunk("states/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/states/list", { page: 1, limit: 15 });
    return data.data || [];
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not load states"));
  }
});

/* POST /admin/states/create  { name, status } */
export const createState = createAsyncThunk("states/create", async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/states/create", body);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not add state"));
  }
});

/* PUT /admin/states/update/:id  { name, status } */
export const updateState = createAsyncThunk("states/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/admin/states/update/${id}`, body);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not update state"));
  }
});

/* DELETE /admin/states/delete/:id */
export const deleteState = createAsyncThunk("states/delete", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/admin/states/delete/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not delete state"));
  }
});

const statesSlice = createSlice({
  name: "states",
  initialState: { list: [], loading: false, saving: false, error: "" },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchStates.pending, (s) => { s.loading = true; s.error = ""; })
      .addCase(fetchStates.fulfilled, (s, { payload }) => { s.loading = false; s.list = payload; })
      .addCase(fetchStates.rejected, (s, { payload }) => { s.loading = false; s.error = payload || "Could not load states"; })
      .addCase(createState.pending, (s) => { s.saving = true; })
      .addCase(createState.fulfilled, (s) => { s.saving = false; })
      .addCase(createState.rejected, (s) => { s.saving = false; })
      .addCase(updateState.pending, (s) => { s.saving = true; })
      .addCase(updateState.fulfilled, (s) => { s.saving = false; })
      .addCase(updateState.rejected, (s) => { s.saving = false; })
      .addCase(deleteState.fulfilled, (s, { meta }) => { s.list = s.list.filter((x) => x.id !== meta.arg); });
  },
});

export default statesSlice.reducer;
