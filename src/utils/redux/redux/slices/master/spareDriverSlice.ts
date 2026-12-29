import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { spareDriverApi } from "../../api/spareDriverApi";
import { apiError } from "../../api/masterApi";

/* Spare drivers slice (state.spareDriver). API: redux/api/spareDriverApi.ts */

// MODEL
export interface SpareDriver {
    id: number | string;
    [key: string]: any;
}

interface SpareDriverState {
    items: SpareDriver[];
    selected: SpareDriver | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: SpareDriverState = {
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
export const getAllSpareDrivers = createAsyncThunk<SpareDriver[], void, ThunkConfig>(
    "spareDrivers/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await spareDriverApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load spare drivers"));
        }
    }
);

export const getSpareDriverById = createAsyncThunk<SpareDriver, number | string, ThunkConfig>(
    "spareDrivers/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await spareDriverApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load spare driver details"));
        }
    }
);

export const createSpareDriver = createAsyncThunk<any, Partial<SpareDriver>, ThunkConfig>(
    "spareDrivers/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await spareDriverApi.create(form);
            await dispatch(getAllSpareDrivers());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateSpareDriver = createAsyncThunk<any, { id: number | string; form: Partial<SpareDriver> }, ThunkConfig>(
    "spareDrivers/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await spareDriverApi.update(id, form);
            await dispatch(getAllSpareDrivers());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteSpareDriver = createAsyncThunk<any, number | string, ThunkConfig>(
    "spareDrivers/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await spareDriverApi.remove(id);
            await dispatch(getAllSpareDrivers());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const SpareDriverSlice = createSlice({
    name: "spareDriver",
    initialState,
    reducers: {
        clearSelectedSpareDriver(state) {
            state.selected = null;
        },
        clearSpareDriverError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllSpareDrivers.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllSpareDrivers.fulfilled, (state, action: PayloadAction<SpareDriver[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllSpareDrivers.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load spare drivers";
            })

            // GET BY ID
            .addCase(getSpareDriverById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })

            // CREATE
            .addCase(createSpareDriver.pending, (state) => {
                state.saving = true;
            })
            .addCase(createSpareDriver.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createSpareDriver.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateSpareDriver.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateSpareDriver.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateSpareDriver.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteSpareDriver.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteSpareDriver.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteSpareDriver.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedSpareDriver, clearSpareDriverError } = SpareDriverSlice.actions;
export default SpareDriverSlice.reducer;
