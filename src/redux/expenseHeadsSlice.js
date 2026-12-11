import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api.js";
import { LIST_BODY, asRow, clean } from "../masterApi.js";

const errMsg = (err, fallback) => { const m = err.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || fallback; };

/* POST /admin/expenseHeads/list -> { data: [...] }  (status boolean -> "Active"/"Inactive") */
export const fetchExpenseHeads = createAsyncThunk("expenseHeads/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/expenseHeads/list", LIST_BODY);
    return (data.data || []).map(asRow);
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not load expense heads"));
  }
});

/* POST /admin/expenseHeads/create  { title, narration, status } */
export const createExpenseHead = createAsyncThunk("expenseHeads/create", async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/admin/expenseHeads/create", clean(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not add expense head"));
  }
});

/* PUT /admin/expenseHeads/update/:id */
export const updateExpenseHead = createAsyncThunk("expenseHeads/update", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/admin/expenseHeads/update/${id}`, clean(body));
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not update expense head"));
  }
});

/* DELETE /admin/expenseHeads/delete/:id */
export const deleteExpenseHead = createAsyncThunk("expenseHeads/delete", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/admin/expenseHeads/delete/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Could not delete expense head"));
  }
});

const expenseHeadsSlice = createSlice({
  name: "expenseHeads",
  initialState: { list: [], loading: false, saving: false, error: "" },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchExpenseHeads.pending, (s) => { s.loading = true; s.error = ""; })
      .addCase(fetchExpenseHeads.fulfilled, (s, { payload }) => { s.loading = false; s.list = payload; })
      .addCase(fetchExpenseHeads.rejected, (s, { payload }) => { s.loading = false; s.error = payload || "Could not load expense heads"; });
    [createExpenseHead, updateExpenseHead].forEach((t) =>
      b.addCase(t.pending, (s) => { s.saving = true; })
        .addCase(t.fulfilled, (s) => { s.saving = false; })
        .addCase(t.rejected, (s) => { s.saving = false; }));
  },
});

export default expenseHeadsSlice.reducer;
