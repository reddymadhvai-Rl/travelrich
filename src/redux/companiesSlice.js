import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api.js";
import { LIST_BODY, asRow, fileList, toFormData } from "../masterApi.js";

const errMsg = (err, fallback) => { const m = err.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || fallback; };

/* API row -> table row (nested names flattened, file urls -> [{ name, url }], status -> "Active"/"Inactive") */
const toRow = (r) => ({
  ...asRow(r), companyType: r.companyType?.name || "", state: r.state?.name || "",
  gstAttachment: fileList(r.gstAttachment), panAttachment: fileList(r.panAttachment),
});

/* POST /admin/companies/list -> { data: [...] } */
export const fetchCompanies = createAsyncThunk("companies/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/companies/list", LIST_BODY);
    return (data.data || []).map(toRow);
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not load companies"));
  }
});

/* POST /admin/companies/create  (multipart/form-data: GST / PAN attachments) */
export const createCompany = createAsyncThunk("companies/create", async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/companies/create", toFormData(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not add company"));
  }
});

/* PUT /admin/companies/update/:id  (multipart/form-data) */
export const updateCompany = createAsyncThunk("companies/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/admin/companies/update/${id}`, toFormData(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not update company"));
  }
});

/* DELETE /admin/companies/delete/:id */
export const deleteCompany = createAsyncThunk("companies/delete", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/admin/companies/delete/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not delete company"));
  }
});

const companiesSlice = createSlice({
  name: "companies",
  initialState: { list: [], loading: false, saving: false, error: "" },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchCompanies.pending, (s) => { s.loading = true; s.error = ""; })
      .addCase(fetchCompanies.fulfilled, (s, { payload }) => { s.loading = false; s.list = payload; })
      .addCase(fetchCompanies.rejected, (s, { payload }) => { s.loading = false; s.error = payload || "Could not load companies"; });
    [createCompany, updateCompany].forEach((t) =>
      b.addCase(t.pending, (s) => { s.saving = true; })
        .addCase(t.fulfilled, (s) => { s.saving = false; })
        .addCase(t.rejected, (s) => { s.saving = false; }));
  },
});

export default companiesSlice.reducer;
