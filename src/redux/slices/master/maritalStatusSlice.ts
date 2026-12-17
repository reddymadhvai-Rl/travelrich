import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, maritalStatusesApi } from "../../api/masterApi";

/* Marital statuses slice (state.maritalStatuses). API: redux/api/masterApi.ts */

// MODEL
export interface MaritalStatus {
    id: number | string;
    maritalStatus: string;
    status: "Active" | "Inactive";
}

interface MaritalStatusState {
    items: MaritalStatus[];
    selected: MaritalStatus | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: MaritalStatusState = {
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
export const getAllMaritalStatuses = createAsyncThunk<MaritalStatus[], void, ThunkConfig>(
    "maritalStatuses/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await maritalStatusesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load marital statuses"));
        }
    }
);

export const createMaritalStatus = createAsyncThunk<any, Partial<MaritalStatus>, ThunkConfig>(
    "maritalStatuses/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await maritalStatusesApi.create(form);
            await dispatch(getAllMaritalStatuses());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateMaritalStatus = createAsyncThunk<any, { id: number | string; form: Partial<MaritalStatus> }, ThunkConfig>(
    "maritalStatuses/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await maritalStatusesApi.update(id, form);
            await dispatch(getAllMaritalStatuses());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteMaritalStatus = createAsyncThunk<any, number | string, ThunkConfig>(
    "maritalStatuses/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await maritalStatusesApi.remove(id);
            await dispatch(getAllMaritalStatuses());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const MaritalStatusSlice = createSlice({
    name: "maritalStatuses",
    initialState,
    reducers: {
        clearSelectedMaritalStatus(state) {
            state.selected = null;
        },
        clearMaritalStatusError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllMaritalStatuses.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllMaritalStatuses.fulfilled, (state, action: PayloadAction<MaritalStatus[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllMaritalStatuses.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load marital statuses";
            })

            // CREATE
            .addCase(createMaritalStatus.pending, (state) => {
                state.saving = true;
            })
            .addCase(createMaritalStatus.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createMaritalStatus.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateMaritalStatus.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateMaritalStatus.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateMaritalStatus.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteMaritalStatus.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteMaritalStatus.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteMaritalStatus.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedMaritalStatus, clearMaritalStatusError } = MaritalStatusSlice.actions;
export default MaritalStatusSlice.reducer;
