import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { leavesApi } from "../api/leavesApi";
import { apiError } from "../api/masterApi";

/* Leaves slice (state.leaves). API: redux/api/leavesApi.ts */

// MODEL
export interface Leave {
    id: number | string;
    name: string;
    leaveType: string;
    leaveFromDate: string;
    leaveToDate: string;
    status: string;
    [key: string]: any;
}

interface LeaveState {
    items: Leave[];
    selected: Leave | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: LeaveState = {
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
export const getAllLeaves = createAsyncThunk<Leave[], void, ThunkConfig>(
    "leaves/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await leavesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load leaves"));
        }
    }
);

export const getLeaveById = createAsyncThunk<Leave, number | string, ThunkConfig>(
    "leaves/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await leavesApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load leave details"));
        }
    }
);

export const acceptLeave = createAsyncThunk<any, number | string, ThunkConfig>(
    "leaves/acceptLeave",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await leavesApi.accept(id);
            await dispatch(getAllLeaves());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not accept the leave"));
        }
    }
);

export const rejectLeave = createAsyncThunk<any, { id: number | string; reason: string }, ThunkConfig>(
    "leaves/rejectLeave",
    async ({ id, reason }, { dispatch, rejectWithValue }) => {
        try {
            const res = await leavesApi.reject(id, reason);
            await dispatch(getAllLeaves());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not reject the leave"));
        }
    }
);

// SLICE
const LeaveSlice = createSlice({
    name: "leaves",
    initialState,
    reducers: {
        clearSelectedLeave(state) {
            state.selected = null;
        },
        clearLeaveError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllLeaves.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllLeaves.fulfilled, (state, action: PayloadAction<Leave[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllLeaves.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load leaves";
            })

            // GET BY ID
            .addCase(getLeaveById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(getLeaveById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Could not load leave details";
            })

            // ACCEPT
            .addCase(acceptLeave.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(acceptLeave.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(acceptLeave.rejected, (state) => {
                state.busyId = null;
            })

            // REJECT
            .addCase(rejectLeave.pending, (state, { meta }) => {
                state.busyId = meta.arg.id;
            })
            .addCase(rejectLeave.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(rejectLeave.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedLeave, clearLeaveError } = LeaveSlice.actions;
export default LeaveSlice.reducer;
