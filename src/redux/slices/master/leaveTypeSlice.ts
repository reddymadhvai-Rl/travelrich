import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, leaveTypesApi } from "../../api/masterApi";

/* Leave Type – Master Data slice (state.master.leaveTypes).
   Rows are loaded from the API; create / update / delete refresh the list once the server has answered.
   Toasts and loading spinners are handled by <DataPage master="leaveTypes" />. */

// MODEL
export interface LeaveType {
    id: number | string;
    leaveType: string;
    status: "Active" | "Inactive";
    createdAt?: string;
    updatedAt?: string;
}

interface LeaveTypeState {
    items: LeaveType[];
    selected: LeaveType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null; // row being deleted / cancelled / restored
    error: string;
}

const initialState: LeaveTypeState = {
    items: [],
    selected: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

// THUNKS
export const getAllLeaveTypes = createAsyncThunk<LeaveType[], void, ThunkConfig>(
    "master/leaveTypes/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await leaveTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load leave types"));
        }
    }
);

export const getLeaveTypeById = createAsyncThunk<LeaveType, number | string, ThunkConfig>(
    "master/leaveTypes/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await leaveTypesApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load record"));
        }
    }
);

export const createLeaveType = createAsyncThunk<any, Partial<LeaveType>, ThunkConfig>(
    "master/leaveTypes/create",
    async (formData, { dispatch, rejectWithValue }) => {
        try {
            const res = await leaveTypesApi.create(formData);
            await dispatch(getAllLeaveTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

/* row: true = a row action (cancel / restore), so only that row shows a spinner */
export const updateLeaveType = createAsyncThunk<any, { id: number | string; form: Partial<LeaveType>; row?: boolean }, ThunkConfig>(
    "master/leaveTypes/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await leaveTypesApi.update(id, form);
            await dispatch(getAllLeaveTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteLeaveType = createAsyncThunk<any, number | string, ThunkConfig>(
    "master/leaveTypes/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await leaveTypesApi.remove(id);
            await dispatch(getAllLeaveTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const LeaveTypeSlice = createSlice({
    name: "master_leaveTypes",
    initialState,
    reducers: {
        clearSelectedLeaveType(state) {
            state.selected = null;
        },
        clearLeaveTypeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllLeaveTypes.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllLeaveTypes.fulfilled, (state, action: PayloadAction<LeaveType[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllLeaveTypes.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load leave types";
            })

            // GET BY ID
            .addCase(getLeaveTypeById.fulfilled, (state, action: PayloadAction<LeaveType>) => {
                state.selected = action.payload;
            })
            .addCase(getLeaveTypeById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Failed to load record";
            })

            // CREATE
            .addCase(createLeaveType.pending, (state) => {
                state.saving = true;
            })
            .addCase(createLeaveType.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createLeaveType.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateLeaveType.pending, (state, { meta }) => {
                if (meta.arg.row) state.busyId = meta.arg.id;
                else state.saving = true;
            })
            .addCase(updateLeaveType.fulfilled, (state) => {
                state.saving = false;
                state.busyId = null;
            })
            .addCase(updateLeaveType.rejected, (state) => {
                state.saving = false;
                state.busyId = null;
            })

            // DELETE
            .addCase(deleteLeaveType.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteLeaveType.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteLeaveType.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedLeaveType, clearLeaveTypeError } = LeaveTypeSlice.actions;
export default LeaveTypeSlice.reducer;
