import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { vehicleApi } from "../api/vehicleApi";
import { apiError } from "../api/masterApi";

/* Vehicles slice (state.vehicles). API: redux/api/vehicleApi.ts */

// MODEL
export interface Vehicle {
    id: number | string;
    regNo: string;
    status: string;
    [key: string]: any;
}

interface VehicleState {
    items: Vehicle[];
    selected: Vehicle | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: VehicleState = {
    items: [],
    selected: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

/* API row -> the shape the screens use */
const toUi = (r: any): Vehicle => ({
    id: String(r.id),
    regNo: r.vehicleNumber ?? "", number: r.vehicleNumber ?? "",
    make: r.vehicleMakeTitle ?? "", makeId: r.vehicleMakeId,
    model: r.vehicleModelName ?? "", modelId: r.vehicleModelId,
    type: r.vehicleTypeTitle ?? "", typeId: r.vehicleTypeId,
    seatsId: r.seatingCapacityId ?? r.seatingCapacity?.id ?? "",
    seats: r.seatingCapacityName ?? r.seatingCapacity?.name ?? "",
    mfgMonth: r.manufactureMonthYear ?? "",
    regDate: r.registrationDate ?? "",
    chassisNo: r.chassisNumber ?? "",
    engineNo: r.engineNumber ?? "",
    status: r.status === false ? "Inactive" : "Available",
    trip: "No Booking",
});

// THUNKS
export const getAllVehicles = createAsyncThunk<Vehicle[], void, ThunkConfig>(
    "vehicles/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return (await vehicleApi.listAll()).map(toUi);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load vehicles"));
        }
    }
);

export const getVehicleById = createAsyncThunk<Vehicle, number | string, ThunkConfig>(
    "vehicles/getById",
    async (id, { rejectWithValue }) => {
        try {
            const { data } = await vehicleApi.getById(id);
            return toUi(data?.data || data);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load vehicle details"));
        }
    }
);

export const createVehicle = createAsyncThunk<any, Record<string, unknown>, ThunkConfig>(
    "vehicles/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const { data } = await vehicleApi.create(form);
            await dispatch(getAllVehicles());
            return data;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateVehicle = createAsyncThunk<any, { id: number | string; form: Record<string, unknown> }, ThunkConfig>(
    "vehicles/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const { data } = await vehicleApi.update(id, form);
            await dispatch(getAllVehicles());
            return data;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteVehicle = createAsyncThunk<any, number | string, ThunkConfig>(
    "vehicles/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const { data } = await vehicleApi.remove(id);
            await dispatch(getAllVehicles());
            return data;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const VehicleSlice = createSlice({
    name: "vehicles",
    initialState,
    reducers: {
        clearSelectedVehicle(state) {
            state.selected = null;
        },
        clearVehicleError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllVehicles.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllVehicles.fulfilled, (state, action: PayloadAction<Vehicle[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllVehicles.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load vehicles";
            })

            // GET BY ID
            .addCase(getVehicleById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(getVehicleById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Could not load vehicle details";
            })

            // CREATE
            .addCase(createVehicle.pending, (state) => {
                state.saving = true;
            })
            .addCase(createVehicle.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createVehicle.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateVehicle.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateVehicle.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateVehicle.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteVehicle.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteVehicle.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteVehicle.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedVehicle, clearVehicleError } = VehicleSlice.actions;
export default VehicleSlice.reducer;
