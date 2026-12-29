import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { employeeApi } from "../api/employeeApi";
import { apiError } from "../api/masterApi";

/* Employees slice (state.employee). API: redux/api/employeeApi.ts */

// MODEL
export interface Employee {
    id: number | string;
    authId: number | string;
    name: string;
    [key: string]: any;
}

interface EmployeeState {
    items: Employee[];
    selected: any | null;
    selectedId: string | null;    // authId of the open profile
    requestId: string | null;     // latest getById call, so a slow old reply is ignored
    selectedError: string;        // open profile error
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: EmployeeState = {
    items: [],
    selected: null,
    selectedId: null,
    requestId: null,
    selectedError: "",
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

// THUNKS
export const getAllEmployees = createAsyncThunk<Employee[], void, ThunkConfig>(
    "employee/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await employeeApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load employees"));
        }
    }
);

export const getEmployeeById = createAsyncThunk<any, string, ThunkConfig>(
    "employee/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await employeeApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load employee details"));
        }
    }
);

export const createEmployee = createAsyncThunk<any, { form: any; ids: any }, ThunkConfig>(
    "employee/create",
    async ({ form, ids }, { dispatch, rejectWithValue }) => {
        try {
            return await employeeApi.create(form, ids);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateEmployee = createAsyncThunk<any, { id: string; form: any; ids: any }, ThunkConfig>(
    "employee/update",
    async ({ id, form, ids }, { dispatch, rejectWithValue }) => {
        try {
            return await employeeApi.update(id, form, ids);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteEmployee = createAsyncThunk<any, number | string, ThunkConfig>(
    "employee/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await employeeApi.remove(id);
            await dispatch(getAllEmployees());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const EmployeeSlice = createSlice({
    name: "employee",
    initialState,
    reducers: {
        clearSelectedEmployee(state) {
            state.selected = null;
            state.selectedId = null;
            state.requestId = null;
            state.selectedError = "";
        },
        clearEmployeeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllEmployees.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllEmployees.fulfilled, (state, action: PayloadAction<Employee[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllEmployees.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load employees";
            })

            // GET BY ID
            .addCase(getEmployeeById.pending, (state, { meta }) => {
                state.selected = null;
                state.selectedId = meta.arg;
                state.requestId = meta.requestId;
                state.selectedError = "";
            })
            .addCase(getEmployeeById.fulfilled, (state, action) => {
                if (state.requestId === action.meta.requestId) state.selected = action.payload;
            })
            .addCase(getEmployeeById.rejected, (state, action) => {
                if (state.requestId === action.meta.requestId) state.selectedError = action.payload || "Could not load the profile";
            })

            // CREATE
            .addCase(createEmployee.pending, (state) => {
                state.saving = true;
            })
            .addCase(createEmployee.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createEmployee.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateEmployee.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateEmployee.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateEmployee.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteEmployee.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteEmployee.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteEmployee.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedEmployee, clearEmployeeError } = EmployeeSlice.actions;
export default EmployeeSlice.reducer;
