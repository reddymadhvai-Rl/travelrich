import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { vehicleChecklistApi, toChecklistBody } from "../../api/vehicleChecklistApi";
import { apiError } from "../../api/masterApi";

/* Vehicle checklist slice (state.vehicleChecklists). API: redux/api/vehicleChecklistApi.ts */

// MODEL
export interface VehicleChecklist {
    id: number | string;
    title: string;
    status: number;            // 1 active, 0 inactive
    [key: string]: any;
}

interface VehicleChecklistState {
    items: VehicleChecklist[];
    selected: VehicleChecklist | null;
    options: { roleTypes: any[]; frequencies: any[]; checklistTimes: any[]; statuses: any[] };
    history: { data: any[]; total: number };   // submissions
    historyFetching: boolean;
    historyRequestId: string | null;           // latest call, so a slow old reply is ignored
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: VehicleChecklistState = {
    items: [],
    selected: null,
    options: { roleTypes: [], frequencies: [], checklistTimes: [], statuses: [] },
    history: { data: [], total: 0 },
    historyFetching: false,
    historyRequestId: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

// THUNKS
export const getAllVehicleChecklists = createAsyncThunk<VehicleChecklist[], void, ThunkConfig>(
    "vehicleChecklists/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await vehicleChecklistApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load checklists"));
        }
    }
);

export const getVehicleChecklistOptions = createAsyncThunk<any, void, ThunkConfig>(
    "vehicleChecklists/getOptions",
    async (_, { rejectWithValue }) => {
        try {
            return await vehicleChecklistApi.options();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load options"));
        }
    }
);

export const getVehicleChecklistById = createAsyncThunk<VehicleChecklist, number | string, ThunkConfig>(
    "vehicleChecklists/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await vehicleChecklistApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load checklist"));
        }
    }
);

export const createVehicleChecklist = createAsyncThunk<any, any, ThunkConfig>(
    "vehicleChecklists/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleChecklistApi.create(toChecklistBody(form));
            await dispatch(getAllVehicleChecklists());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateVehicleChecklist = createAsyncThunk<any, { id: number | string; form: any }, ThunkConfig>(
    "vehicleChecklists/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleChecklistApi.update(id, toChecklistBody(form));
            await dispatch(getAllVehicleChecklists());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const toggleVehicleChecklistStatus = createAsyncThunk<any, number | string, ThunkConfig>(
    "vehicleChecklists/toggleStatus",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const full = await vehicleChecklistApi.getById(id);
            const res = await vehicleChecklistApi.update(id, toChecklistBody({ ...full, status: Number(full.status) === 1 ? 0 : 1 }));
            await dispatch(getAllVehicleChecklists());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not change status"));
        }
    }
);

export const deleteVehicleChecklist = createAsyncThunk<any, number | string, ThunkConfig>(
    "vehicleChecklists/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleChecklistApi.remove(id);
            await dispatch(getAllVehicleChecklists());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

export const getChecklistHistory = createAsyncThunk<any, Record<string, any>, ThunkConfig>(
    "vehicleChecklists/getHistory",
    async (body, { rejectWithValue }) => {
        try {
            return await vehicleChecklistApi.history(body);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load history"));
        }
    }
);

export const getChecklistHistoryDetail = createAsyncThunk<any, { empId: any; date: string }, ThunkConfig>(
    "vehicleChecklists/getHistoryDetail",
    async ({ empId, date }, { rejectWithValue }) => {
        try {
            return await vehicleChecklistApi.historyDetail(empId, date);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load details"));
        }
    }
);

// SLICE
const VehicleChecklistSlice = createSlice({
    name: "vehicleChecklists",
    initialState,
    reducers: {
        clearSelectedVehicleChecklist(state) {
            state.selected = null;
        },
        clearVehicleChecklistError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllVehicleChecklists.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllVehicleChecklists.fulfilled, (state, action: PayloadAction<VehicleChecklist[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllVehicleChecklists.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load checklists";
            })

            // OPTIONS
            .addCase(getVehicleChecklistOptions.fulfilled, (state, action) => {
                state.options = action.payload;
            })

            // GET BY ID
            .addCase(getVehicleChecklistById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })

            // CREATE
            .addCase(createVehicleChecklist.pending, (state) => {
                state.saving = true;
            })
            .addCase(createVehicleChecklist.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createVehicleChecklist.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateVehicleChecklist.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateVehicleChecklist.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateVehicleChecklist.rejected, (state) => {
                state.saving = false;
            })

            // CHANGE STATUS
            .addCase(toggleVehicleChecklistStatus.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(toggleVehicleChecklistStatus.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(toggleVehicleChecklistStatus.rejected, (state) => {
                state.busyId = null;
            })

            // DELETE
            .addCase(deleteVehicleChecklist.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteVehicleChecklist.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteVehicleChecklist.rejected, (state) => {
                state.busyId = null;
            })

            // HISTORY
            .addCase(getChecklistHistory.pending, (state, { meta }) => {
                state.historyFetching = true;
                state.historyRequestId = meta.requestId;
                state.error = "";
            })
            .addCase(getChecklistHistory.fulfilled, (state, action) => {
                if (state.historyRequestId !== action.meta.requestId) return; // a slow old reply
                state.historyFetching = false;
                state.history = action.payload;
            })
            .addCase(getChecklistHistory.rejected, (state, action) => {
                if (state.historyRequestId !== action.meta.requestId) return;
                state.historyFetching = false;
                state.history = { data: [], total: 0 };
                state.error = action.payload || "Something went wrong";
            });
    },
});

export const { clearSelectedVehicleChecklist, clearVehicleChecklistError } = VehicleChecklistSlice.actions;
export default VehicleChecklistSlice.reducer;
