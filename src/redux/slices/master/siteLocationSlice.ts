import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { siteLocationApi } from "../../api/siteLocationApi";
import { apiError } from "../../api/masterApi";

/* Site locations slice (state.siteLocation). API: redux/api/siteLocationApi.ts */

// MODEL
export interface SiteLocation {
    id: number | string;
    siteLocationName: string;
    branch?: string;
    branchId?: number | string;
    latitude: string;
    longitude: string;
    radiusInMeters: string;
    status: "Active" | "Inactive";
}

interface SiteLocationState {
    items: SiteLocation[];
    selected: SiteLocation | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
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
    "siteLocation/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await siteLocationApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load site locations"));
        }
    }
);

export const createSiteLocation = createAsyncThunk<any, Partial<SiteLocation>, ThunkConfig>(
    "siteLocation/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await siteLocationApi.create(form);
            await dispatch(getAllSiteLocations());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateSiteLocation = createAsyncThunk<any, { id: number | string; form: Partial<SiteLocation> }, ThunkConfig>(
    "siteLocation/update",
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
    "siteLocation/delete",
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
    name: "siteLocation",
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
            .addCase(updateSiteLocation.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateSiteLocation.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateSiteLocation.rejected, (state) => {
                state.saving = false;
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
