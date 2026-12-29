import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, vehicleModelsApi } from "../../api/masterApi";
import { sameName, nameById, ensureLoaded } from "../helpers";
import { getAllVehicleMakes } from "./vehicleMakeSlice";

/* Vehicle models slice (state.vehicleModels). API: redux/api/masterApi.ts */

// MODEL
export interface VehicleModel {
    id: number | string;
    name: string;
    vehicleMake?: string;
    vehicleMakeId?: number | string;
    status: "Active" | "Inactive";
}

interface VehicleModelState {
    items: VehicleModel[];
    selected: VehicleModel | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: VehicleModelState = {
    items: [],
    selected: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

/* the form holds the Make NAME, the API wants vehicleMakeId */
const ensureLookups = (dispatch: any, getState: any) => ensureLoaded(dispatch, getState, { vehicleMake: getAllVehicleMakes });
const toIds = (state: any, form: Partial<VehicleModel>) => {
    const make = state.vehicleMake.items.find((x: any) => sameName(x.title, form.vehicleMake));
    if (make?.id === undefined) throw new Error("Selected vehicle make was not found");
    return { ...form, vehicleMakeId: make.id };
};

// THUNKS
export const getAllVehicleModels = createAsyncThunk<VehicleModel[], void, ThunkConfig>(
    "vehicleModels/getAll",
    async (_, { dispatch, getState, rejectWithValue }) => {
        try {
            const rows = await vehicleModelsApi.list();
            if (rows.every((r: any) => r.vehicleMake)) return rows;
            await ensureLookups(dispatch, getState);
            const makes = (getState() as any).vehicleMake.items;
            return rows.map((r: any) => ({ ...r, vehicleMake: r.vehicleMake || nameById(makes, r.vehicleMakeId, "title") }));
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load vehicle models"));
        }
    }
);

export const getVehicleModelById = createAsyncThunk<VehicleModel, number | string, ThunkConfig>(
    "vehicleModels/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await vehicleModelsApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load vehicle model details"));
        }
    }
);

export const createVehicleModel = createAsyncThunk<any, Partial<VehicleModel>, ThunkConfig>(
    "vehicleModels/create",
    async (form, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await vehicleModelsApi.create(toIds(getState(), form));
            await dispatch(getAllVehicleModels());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not save") : error?.message || "Could not save");
        }
    }
);

export const updateVehicleModel = createAsyncThunk<any, { id: number | string; form: Partial<VehicleModel> }, ThunkConfig>(
    "vehicleModels/update",
    async ({ id, form }, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await vehicleModelsApi.update(id, toIds(getState(), form));
            await dispatch(getAllVehicleModels());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not update") : error?.message || "Could not update");
        }
    }
);

export const deleteVehicleModel = createAsyncThunk<any, number | string, ThunkConfig>(
    "vehicleModels/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleModelsApi.remove(id);
            await dispatch(getAllVehicleModels());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const VehicleModelSlice = createSlice({
    name: "vehicleModels",
    initialState,
    reducers: {
        clearSelectedVehicleModel(state) {
            state.selected = null;
        },
        clearVehicleModelError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllVehicleModels.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllVehicleModels.fulfilled, (state, action: PayloadAction<VehicleModel[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllVehicleModels.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load vehicle models";
            })

            // GET BY ID
            .addCase(getVehicleModelById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(getVehicleModelById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Could not load vehicle model details";
            })

            // CREATE
            .addCase(createVehicleModel.pending, (state) => {
                state.saving = true;
            })
            .addCase(createVehicleModel.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createVehicleModel.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateVehicleModel.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateVehicleModel.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateVehicleModel.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteVehicleModel.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteVehicleModel.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteVehicleModel.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedVehicleModel, clearVehicleModelError } = VehicleModelSlice.actions;
export default VehicleModelSlice.reducer;
