import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, vehicleMakeApi } from "../../api/masterApi";

/* Vehicle makes slice (state.vehicleMake). API: redux/api/masterApi.ts */

// MODEL
export interface VehicleMake {
    id: number | string;
    title: string;
    status: "Active" | "Inactive";
}

interface VehicleMakeState {
    items: VehicleMake[];
    selected: VehicleMake | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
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
    "vehicleMake/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await vehicleMakeApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load vehicle makes"));
        }
    }
);

export const createVehicleMake = createAsyncThunk<any, Partial<VehicleMake>, ThunkConfig>(
    "vehicleMake/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleMakeApi.create(form);
            await dispatch(getAllVehicleMakes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateVehicleMake = createAsyncThunk<any, { id: number | string; form: Partial<VehicleMake> }, ThunkConfig>(
    "vehicleMake/update",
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
    "vehicleMake/delete",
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
    name: "vehicleMake",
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
            .addCase(updateVehicleMake.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateVehicleMake.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateVehicleMake.rejected, (state) => {
                state.saving = false;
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
