import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, vehicleMakeApi } from "../../api/masterApi";

/* Vehicle Make – Master Data slice (state.master.vehicleMake).
   Rows are loaded from the API; create / update / delete refresh the list once the server has answered.
   Toasts and loading spinners are handled by <DataPage master="vehicleMake" />. */

// MODEL
export interface VehicleMake {
    id: number | string;
    title: string;
    status: "Active" | "Inactive";
    createdAt?: string;
    updatedAt?: string;
}

interface VehicleMakeState {
    items: VehicleMake[];
    selected: VehicleMake | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null; // row being deleted / cancelled / restored
    error: string;
}

const initialState: VehicleMakeState = {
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
export const getAllVehicleMakes = createAsyncThunk<VehicleMake[], void, ThunkConfig>(
    "master/vehicleMake/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await vehicleMakeApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load vehicle makes"));
        }
    }
);

export const getVehicleMakeById = createAsyncThunk<VehicleMake, number | string, ThunkConfig>(
    "master/vehicleMake/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await vehicleMakeApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load record"));
        }
    }
);

export const createVehicleMake = createAsyncThunk<any, Partial<VehicleMake>, ThunkConfig>(
    "master/vehicleMake/create",
    async (formData, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleMakeApi.create(formData);
            await dispatch(getAllVehicleMakes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

/* row: true = a row action (cancel / restore), so only that row shows a spinner */
export const updateVehicleMake = createAsyncThunk<any, { id: number | string; form: Partial<VehicleMake>; row?: boolean }, ThunkConfig>(
    "master/vehicleMake/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleMakeApi.update(id, form);
            await dispatch(getAllVehicleMakes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteVehicleMake = createAsyncThunk<any, number | string, ThunkConfig>(
    "master/vehicleMake/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleMakeApi.remove(id);
            await dispatch(getAllVehicleMakes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const VehicleMakeSlice = createSlice({
    name: "master_vehicleMake",
    initialState,
    reducers: {
        clearSelectedVehicleMake(state) {
            state.selected = null;
        },
        clearVehicleMakeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllVehicleMakes.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllVehicleMakes.fulfilled, (state, action: PayloadAction<VehicleMake[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllVehicleMakes.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load vehicle makes";
            })

            // GET BY ID
            .addCase(getVehicleMakeById.fulfilled, (state, action: PayloadAction<VehicleMake>) => {
                state.selected = action.payload;
            })
            .addCase(getVehicleMakeById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Failed to load record";
            })

            // CREATE
            .addCase(createVehicleMake.pending, (state) => {
                state.saving = true;
            })
            .addCase(createVehicleMake.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createVehicleMake.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateVehicleMake.pending, (state, { meta }) => {
                if (meta.arg.row) state.busyId = meta.arg.id;
                else state.saving = true;
            })
            .addCase(updateVehicleMake.fulfilled, (state) => {
                state.saving = false;
                state.busyId = null;
            })
            .addCase(updateVehicleMake.rejected, (state) => {
                state.saving = false;
                state.busyId = null;
            })

            // DELETE
            .addCase(deleteVehicleMake.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteVehicleMake.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteVehicleMake.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedVehicleMake, clearVehicleMakeError } = VehicleMakeSlice.actions;
export default VehicleMakeSlice.reducer;
