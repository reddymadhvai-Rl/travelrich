import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, vehicleCategoryApi } from "../../api/masterApi";

/* Vehicle Category – Master Data slice (state.master.vehicleCategory).
   Rows are loaded from the API; create / update / delete refresh the list once the server has answered.
   Toasts and loading spinners are handled by <DataPage master="vehicleCategory" />. */

// MODEL
export interface VehicleCategory {
    id: number | string;
    name: string;
    description?: string;
    status: "Active" | "Inactive";
    createdAt?: string;
    updatedAt?: string;
}

interface VehicleCategoryState {
    items: VehicleCategory[];
    selected: VehicleCategory | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null; // row being deleted / cancelled / restored
    error: string;
}

const initialState: VehicleCategoryState = {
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
export const getAllVehicleCategories = createAsyncThunk<VehicleCategory[], void, ThunkConfig>(
    "master/vehicleCategory/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await vehicleCategoryApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load vehicle categories"));
        }
    }
);

export const getVehicleCategoryById = createAsyncThunk<VehicleCategory, number | string, ThunkConfig>(
    "master/vehicleCategory/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await vehicleCategoryApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load record"));
        }
    }
);

export const createVehicleCategory = createAsyncThunk<any, Partial<VehicleCategory>, ThunkConfig>(
    "master/vehicleCategory/create",
    async (formData, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleCategoryApi.create(formData);
            await dispatch(getAllVehicleCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

/* row: true = a row action (cancel / restore), so only that row shows a spinner */
export const updateVehicleCategory = createAsyncThunk<any, { id: number | string; form: Partial<VehicleCategory>; row?: boolean }, ThunkConfig>(
    "master/vehicleCategory/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleCategoryApi.update(id, form);
            await dispatch(getAllVehicleCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteVehicleCategory = createAsyncThunk<any, number | string, ThunkConfig>(
    "master/vehicleCategory/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleCategoryApi.remove(id);
            await dispatch(getAllVehicleCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const VehicleCategorySlice = createSlice({
    name: "master_vehicleCategory",
    initialState,
    reducers: {
        clearSelectedVehicleCategory(state) {
            state.selected = null;
        },
        clearVehicleCategoryError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllVehicleCategories.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllVehicleCategories.fulfilled, (state, action: PayloadAction<VehicleCategory[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllVehicleCategories.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load vehicle categories";
            })

            // GET BY ID
            .addCase(getVehicleCategoryById.fulfilled, (state, action: PayloadAction<VehicleCategory>) => {
                state.selected = action.payload;
            })
            .addCase(getVehicleCategoryById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Failed to load record";
            })

            // CREATE
            .addCase(createVehicleCategory.pending, (state) => {
                state.saving = true;
            })
            .addCase(createVehicleCategory.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createVehicleCategory.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateVehicleCategory.pending, (state, { meta }) => {
                if (meta.arg.row) state.busyId = meta.arg.id;
                else state.saving = true;
            })
            .addCase(updateVehicleCategory.fulfilled, (state) => {
                state.saving = false;
                state.busyId = null;
            })
            .addCase(updateVehicleCategory.rejected, (state) => {
                state.saving = false;
                state.busyId = null;
            })

            // DELETE
            .addCase(deleteVehicleCategory.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteVehicleCategory.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteVehicleCategory.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedVehicleCategory, clearVehicleCategoryError } = VehicleCategorySlice.actions;
export default VehicleCategorySlice.reducer;
