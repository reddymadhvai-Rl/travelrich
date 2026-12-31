import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { tripApi } from "../../api/tripApi";
import { apiError } from "../../api/masterApi";

/* Trips slice (state.trips). API: redux/api/tripApi.ts */

// MODEL
export interface Trip {
    id: number | string;
    empId: number | string;
    vehicleId: number | string;
    driver: string;
    vehicle: string;
    fromLocation: string;
    toLocation: string;
    tripDate: string;      // yyyy-mm-dd
    pickupTime: string;    // HH:mm
    dropTime: string;      // HH:mm
    status: string;        // New | Ongoing | Completed | Cancelled (API 1-4)
    statusNo: number;
    [key: string]: any;
}

interface TripState {
    items: Trip[];
    selected: Trip | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: TripState = {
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
export const getAllTrips = createAsyncThunk<Trip[], void, ThunkConfig>(
    "trips/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await tripApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load trips"));
        }
    }
);

export const createTrip = createAsyncThunk<any, Partial<Trip>, ThunkConfig>(
    "trips/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await tripApi.create(form);
            await dispatch(getAllTrips());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateTrip = createAsyncThunk<any, { id: number | string; form: Partial<Trip> }, ThunkConfig>(
    "trips/update",
    async ({ id, form }, { dispatch, getState, rejectWithValue }) => {
        try {
            /* a from / to name that is no longer in the Routes list has no coordinates in the form – keep the saved ones */
            const old: any = (getState() as any).trips.items.find((x: Trip) => String(x.id) === String(id)) || {};
            const keep = (k: string) => (form[k] !== undefined && form[k] !== "" ? form[k] : old[k]);
            const body = { ...form, empId: keep("empId"), vehicleId: keep("vehicleId"), fromLatitude: keep("fromLatitude"), fromLongitude: keep("fromLongitude"), toLatitude: keep("toLatitude"), toLongitude: keep("toLongitude") };
            const res = await tripApi.update(id, body);
            await dispatch(getAllTrips());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteTrip = createAsyncThunk<any, number | string, ThunkConfig>(
    "trips/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await tripApi.remove(id);
            await dispatch(getAllTrips());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const TripSlice = createSlice({
    name: "trips",
    initialState,
    reducers: {
        clearSelectedTrip(state) {
            state.selected = null;
        },
        clearTripError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllTrips.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllTrips.fulfilled, (state, action: PayloadAction<Trip[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllTrips.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load trips";
            })

            // CREATE
            .addCase(createTrip.pending, (state) => {
                state.saving = true;
            })
            .addCase(createTrip.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createTrip.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateTrip.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateTrip.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateTrip.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteTrip.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteTrip.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteTrip.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedTrip, clearTripError } = TripSlice.actions;
export default TripSlice.reducer;
