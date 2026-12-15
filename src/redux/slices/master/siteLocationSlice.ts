import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError } from "../../api/masterApi";
import { siteLocationApi } from "../../api/siteLocationApi";

/* Site Location – Master Data slice (state.master.siteLocation).
   Rows are loaded from the API; create / update / delete refresh the list once the server has answered.
   Toasts and loading spinners are handled by <DataPage master="siteLocation" />. */

// MODEL
export interface SiteLocation {
    id: number | string;
    siteLocationName: string;
    branch?: string;            // branch NAME shown in the form
    branchId?: number | string; // branch id sent to the API
    latitude: string;           // typed as text in the form, sent as a number
    longitude: string;
    radiusInMeters: string;
    status: "Active" | "Inactive";
    createdAt?: string;
    updatedAt?: string;
}

interface SiteLocationState {
    items: SiteLocation[];
    selected: SiteLocation | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null; // row being deleted / cancelled / restored
    error: string;
}

const initialState: SiteLocationState = {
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
export const getAllSiteLocations = createAsyncThunk<SiteLocation[], void, ThunkConfig>(
    "master/siteLocation/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await siteLocationApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load site locations"));
        }
    }
);

export const getSiteLocationById = createAsyncThunk<SiteLocation, number | string, ThunkConfig>(
    "master/siteLocation/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await siteLocationApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load record"));
        }
    }
);

export const createSiteLocation = createAsyncThunk<any, Partial<SiteLocation>, ThunkConfig>(
    "master/siteLocation/create",
    async (formData, { dispatch, rejectWithValue }) => {
        try {
            const res = await siteLocationApi.create(formData);
            await dispatch(getAllSiteLocations());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

/* row: true = a row action (cancel / restore), so only that row shows a spinner */
export const updateSiteLocation = createAsyncThunk<any, { id: number | string; form: Partial<SiteLocation>; row?: boolean }, ThunkConfig>(
    "master/siteLocation/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await siteLocationApi.update(id, form);
            await dispatch(getAllSiteLocations());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteSiteLocation = createAsyncThunk<any, number | string, ThunkConfig>(
    "master/siteLocation/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await siteLocationApi.remove(id);
            await dispatch(getAllSiteLocations());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const SiteLocationSlice = createSlice({
    name: "master_siteLocation",
    initialState,
    reducers: {
        clearSelectedSiteLocation(state) {
            state.selected = null;
        },
        clearSiteLocationError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllSiteLocations.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllSiteLocations.fulfilled, (state, action: PayloadAction<SiteLocation[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllSiteLocations.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load site locations";
            })

            // GET BY ID
            .addCase(getSiteLocationById.fulfilled, (state, action: PayloadAction<SiteLocation>) => {
                state.selected = action.payload;
            })
            .addCase(getSiteLocationById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Failed to load record";
            })

            // CREATE
            .addCase(createSiteLocation.pending, (state) => {
                state.saving = true;
            })
            .addCase(createSiteLocation.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createSiteLocation.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateSiteLocation.pending, (state, { meta }) => {
                if (meta.arg.row) state.busyId = meta.arg.id;
                else state.saving = true;
            })
            .addCase(updateSiteLocation.fulfilled, (state) => {
                state.saving = false;
                state.busyId = null;
            })
            .addCase(updateSiteLocation.rejected, (state) => {
                state.saving = false;
                state.busyId = null;
            })

            // DELETE
            .addCase(deleteSiteLocation.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteSiteLocation.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteSiteLocation.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedSiteLocation, clearSiteLocationError } = SiteLocationSlice.actions;
export default SiteLocationSlice.reducer;
