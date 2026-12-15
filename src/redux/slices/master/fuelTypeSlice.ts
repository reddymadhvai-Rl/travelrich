import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, fuelTypesApi } from "../../api/masterApi";

/* Fuel Type – Master Data slice (state.master.fuelTypes).
   Rows are loaded from the API; create / update / delete refresh the list once the server has answered.
   Toasts and loading spinners are handled by <DataPage master="fuelTypes" />. */

// MODEL
export interface FuelType {
    id: number | string;
    name: string;
    description?: string;
    status: "Active" | "Inactive";
    createdAt?: string;
    updatedAt?: string;
}

interface FuelTypeState {
    items: FuelType[];
    selected: FuelType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null; // row being deleted / cancelled / restored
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
    "master/fuelTypes/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await fuelTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load fuel types"));
        }
    }
);

export const getFuelTypeById = createAsyncThunk<FuelType, number | string, ThunkConfig>(
    "master/fuelTypes/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await fuelTypesApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load record"));
        }
    }
);

export const createFuelType = createAsyncThunk<any, Partial<FuelType>, ThunkConfig>(
    "master/fuelTypes/create",
    async (formData, { dispatch, rejectWithValue }) => {
        try {
            const res = await fuelTypesApi.create(formData);
            await dispatch(getAllFuelTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

/* row: true = a row action (cancel / restore), so only that row shows a spinner */
export const updateFuelType = createAsyncThunk<any, { id: number | string; form: Partial<FuelType>; row?: boolean }, ThunkConfig>(
    "master/fuelTypes/update",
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
    "master/fuelTypes/delete",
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
    name: "master_fuelTypes",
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

            // GET BY ID
            .addCase(getFuelTypeById.fulfilled, (state, action: PayloadAction<FuelType>) => {
                state.selected = action.payload;
            })
            .addCase(getFuelTypeById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Failed to load record";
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
            .addCase(updateFuelType.pending, (state, { meta }) => {
                if (meta.arg.row) state.busyId = meta.arg.id;
                else state.saving = true;
            })
            .addCase(updateFuelType.fulfilled, (state) => {
                state.saving = false;
                state.busyId = null;
            })
            .addCase(updateFuelType.rejected, (state) => {
                state.saving = false;
                state.busyId = null;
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
