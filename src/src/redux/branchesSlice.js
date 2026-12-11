import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api.js";
import { branchStore } from "../masterStore.js";

const errMsg = (err, fallback) => { const m = err.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || fallback; };

/* API row -> table row (status boolean -> "Active"/"Inactive") */
/* numeric values (branch code, mobile number) may come back from the API as numbers – keep them as text so they always show in the table */
const txt = (v) => (v === undefined || v === null ? "" : String(v));
const toRow = (r) => ({
  ...r,
  code: txt(r.code ?? r.branchCode),
  contactName: txt(r.contactName ?? r.contact_name),
  contactMobile: txt(r.contactMobile ?? r.contactNumber ?? r.contact_mobile ?? r.mobile ?? r.phone),
  status: r.status === false || r.status === "Inactive" ? "Inactive" : "Active",
});

/* POST /admin/branches/list -> { data: [...] }. Also feeds branchStore so every "Branch" dropdown stays in sync. */
export const fetchBranches = createAsyncThunk("branches/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/branches/list", { page: 1, limit: 15 });
    const rows = (data.data || []).map(toRow);
    branchStore.set(rows);
    return rows;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not load branches"));
  }
});

/* POST /admin/branches/create  { name, code, city, contactName, contactMobile, email, address, status } */
export const createBranch = createAsyncThunk("branches/create", async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/branches/create", body);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not add branch"));
  }
});

/* PUT /admin/branches/update/:id */
export const updateBranch = createAsyncThunk("branches/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/admin/branches/update/${id}`, body);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not update branch"));
  }
});

/* DELETE /admin/branches/delete/:id */
export const deleteBranch = createAsyncThunk("branches/delete", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/admin/branches/delete/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not delete branch"));
  }
});

const branchesSlice = createSlice({
  name: "branches",
  initialState: { list: [], loading: false, saving: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchBranches.pending, (s) => { s.loading = true; })
      .addCase(fetchBranches.fulfilled, (s, { payload }) => { s.loading = false; s.list = payload; })
      .addCase(fetchBranches.rejected, (s) => { s.loading = false; });
    [createBranch, updateBranch].forEach((t) =>
      b.addCase(t.pending, (s) => { s.saving = true; })
        .addCase(t.fulfilled, (s) => { s.saving = false; })
        .addCase(t.rejected, (s) => { s.saving = false; }));
  },
});

export default branchesSlice.reducer;
