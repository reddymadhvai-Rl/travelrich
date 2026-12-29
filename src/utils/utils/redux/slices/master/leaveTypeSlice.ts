import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, leaveTypesApi } from "../../api/masterApi";

/* Leave types slice (state.leaveTypes). API: redux/api/masterApi.ts */

// MODEL
export interface LeaveType {
    id: number | string;
    leaveType: string;
    status: "Active" | "Inactive";
}

interface LeaveTypeState {
    items: LeaveType[];
    selected: LeaveType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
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
    "leaveTypes/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await leaveTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load leave types"));
        }
    }
);

export const createLeaveType = createAsyncThunk<any, Partial<LeaveType>, ThunkConfig>(
    "leaveTypes/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await leaveTypesApi.create(form);
            await dispatch(getAllLeaveTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateLeaveType = createAsyncThunk<any, { id: number | string; form: Partial<LeaveType> }, ThunkConfig>(
    "leaveTypes/update",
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
    "leaveTypes/delete",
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
    name: "leaveTypes",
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
            .addCase(updateLeaveType.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateLeaveType.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateLeaveType.rejected, (state) => {
                state.saving = false;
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
