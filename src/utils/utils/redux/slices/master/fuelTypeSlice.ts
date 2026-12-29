import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, fuelTypesApi } from "../../api/masterApi";

/* Fuel types slice (state.fuelTypes). API: redux/api/masterApi.ts */

// MODEL
export interface FuelType {
    id: number | string;
    name: string;
    description?: string;
    status: "Active" | "Inactive";
}

interface FuelTypeState {
    items: FuelType[];
    selected: FuelType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: FuelTypeState = {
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
export const getAllFuelTypes = createAsyncThunk<FuelType[], void, ThunkConfig>(
    "fuelTypes/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await fuelTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load fuel types"));
        }
    }
);

export const createFuelType = createAsyncThunk<any, Partial<FuelType>, ThunkConfig>(
    "fuelTypes/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await fuelTypesApi.create(form);
            await dispatch(getAllFuelTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateFuelType = createAsyncThunk<any, { id: number | string; form: Partial<FuelType> }, ThunkConfig>(
    "fuelTypes/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await fuelTypesApi.update(id, form);
            await dispatch(getAllFuelTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteFuelType = createAsyncThunk<any, number | string, ThunkConfig>(
    "fuelTypes/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await fuelTypesApi.remove(id);
            await dispatch(getAllFuelTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const FuelTypeSlice = createSlice({
    name: "fuelTypes",
    initialState,
    reducers: {
        clearSelectedFuelType(state) {
            state.selected = null;
        },
        clearFuelTypeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllFuelTypes.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllFuelTypes.fulfilled, (state, action: PayloadAction<FuelType[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllFuelTypes.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load fuel types";
            })

            // CREATE
            .addCase(createFuelType.pending, (state) => {
                state.saving = true;
            })
            .addCase(createFuelType.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createFuelType.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateFuelType.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateFuelType.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateFuelType.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteFuelType.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteFuelType.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteFuelType.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedFuelType, clearFuelTypeError } = FuelTypeSlice.actions;
export default FuelTypeSlice.reducer;
