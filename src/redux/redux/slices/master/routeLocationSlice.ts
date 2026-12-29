import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { routeLocationApi } from "../../api/routeLocationApi";
import { apiError } from "../../api/masterApi";

/* Route locations slice (state.routeLocation). API: redux/api/routeLocationApi.ts */

// MODEL
export interface RouteLocation {
    id: number | string;
    routeLocationName: string;
    branch?: string;
    branchId?: number | string;
    latitude: string;
    longitude: string;
    status: "Active" | "Inactive";
}

interface RouteLocationState {
    items: RouteLocation[];
    selected: RouteLocation | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: RouteLocationState = {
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
export const getAllRouteLocations = createAsyncThunk<RouteLocation[], void, ThunkConfig>(
    "routeLocation/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await routeLocationApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load route locations"));
        }
    }
);

export const createRouteLocation = createAsyncThunk<any, Partial<RouteLocation>, ThunkConfig>(
    "routeLocation/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await routeLocationApi.create(form);
            await dispatch(getAllRouteLocations());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateRouteLocation = createAsyncThunk<any, { id: number | string; form: Partial<RouteLocation> }, ThunkConfig>(
    "routeLocation/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await routeLocationApi.update(id, form);
            await dispatch(getAllRouteLocations());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteRouteLocation = createAsyncThunk<any, number | string, ThunkConfig>(
    "routeLocation/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await routeLocationApi.remove(id);
            await dispatch(getAllRouteLocations());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const RouteLocationSlice = createSlice({
    name: "routeLocation",
    initialState,
    reducers: {
        clearSelectedRouteLocation(state) {
            state.selected = null;
        },
        clearRouteLocationError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllRouteLocations.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllRouteLocations.fulfilled, (state, action: PayloadAction<RouteLocation[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllRouteLocations.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load route locations";
            })

            // CREATE
            .addCase(createRouteLocation.pending, (state) => {
                state.saving = true;
            })
            .addCase(createRouteLocation.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createRouteLocation.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateRouteLocation.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateRouteLocation.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateRouteLocation.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteRouteLocation.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteRouteLocation.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteRouteLocation.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedRouteLocation, clearRouteLocationError } = RouteLocationSlice.actions;
export default RouteLocationSlice.reducer;
