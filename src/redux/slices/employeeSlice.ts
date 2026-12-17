import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { employeeApi } from "../api/employeeApi";
import { apiError } from "../api/masterApi";

/* Employee slice (state.employee): one thunk per API call.
   Pages show the toasts, using the message from .unwrap(). */

interface EmployeeState {
  list: any[];
  loading: boolean;             // list is loading
  saving: boolean;              // add / update in progress
  selected: any | null;         // { raw, form } of the open profile
  selectedId: string | null;    // authId of the open profile
  requestId: string | null;     // latest getById call, so a slow old reply is ignored
  error: string;                // list error
  selectedError: string;        // open profile error
}

const initialState: EmployeeState = {
  list: [], loading: false, saving: false,
  selected: null, selectedId: null, requestId: null,
  error: "", selectedError: "",
};

type Config = { rejectValue: string };

export const fetchEmployees = createAsyncThunk<any[], void, Config>("employee/getAll", async (_, { rejectWithValue }) => {
  try { return await employeeApi.list(); }
  catch (e) { return rejectWithValue(apiError(e, "Could not load the employees")); }
});

export const fetchEmployeeById = createAsyncThunk<any, string, Config>("employee/getById", async (id, { rejectWithValue }) => {
  try { return await employeeApi.getById(id); }
  catch (e) { return rejectWithValue(apiError(e, "Could not load the profile")); }
});

export const createEmployee = createAsyncThunk<any, { form: any; ids: any }, Config>("employee/create", async ({ form, ids }, { rejectWithValue }) => {
  try { return await employeeApi.create(form, ids); }
  catch (e) { return rejectWithValue(apiError(e, "Could not save the profile")); }
});

export const updateEmployee = createAsyncThunk<any, { id: string; form: any; ids: any }, Config>("employee/update", async ({ id, form, ids }, { rejectWithValue }) => {
  try { return await employeeApi.update(id, form, ids); }
  catch (e) { return rejectWithValue(apiError(e, "Could not save the profile")); }
});

export const deleteEmployee = createAsyncThunk<any, any, Config>("employee/delete", async (authId, { rejectWithValue }) => {
  try { return await employeeApi.remove(authId); }
  catch (e) { return rejectWithValue(apiError(e, "Could not delete the employee")); }
});

const employeeSlice = createSlice({
  name: "employee",
  initialState,
  reducers: {
    clearSelectedEmployee: (s) => { s.selected = null; s.selectedId = null; s.requestId = null; s.selectedError = ""; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (s) => { s.loading = true; s.error = ""; })
      .addCase(fetchEmployees.fulfilled, (s, a) => { s.loading = false; s.list = a.payload; })
      .addCase(fetchEmployees.rejected, (s, a) => { s.loading = false; s.error = a.payload || "Could not load the employees"; })

      .addCase(fetchEmployeeById.pending, (s, a) => { s.selected = null; s.selectedId = a.meta.arg; s.requestId = a.meta.requestId; s.selectedError = ""; })
      .addCase(fetchEmployeeById.fulfilled, (s, a) => { if (s.requestId === a.meta.requestId) s.selected = a.payload; })
      .addCase(fetchEmployeeById.rejected, (s, a) => { if (s.requestId === a.meta.requestId) s.selectedError = a.payload || "Could not load the profile"; })

      .addCase(createEmployee.pending, (s) => { s.saving = true; })
      .addCase(createEmployee.fulfilled, (s) => { s.saving = false; })
      .addCase(createEmployee.rejected, (s) => { s.saving = false; })
      .addCase(updateEmployee.pending, (s) => { s.saving = true; })
      .addCase(updateEmployee.fulfilled, (s) => { s.saving = false; })
      .addCase(updateEmployee.rejected, (s) => { s.saving = false; })

      .addCase(deleteEmployee.fulfilled, (s, a) => { s.list = s.list.filter((e) => e.authId !== a.meta.arg); });
  },
});

export const { clearSelectedEmployee } = employeeSlice.actions;
export default employeeSlice.reducer;
