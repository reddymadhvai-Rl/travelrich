import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { employeeApi, roleIdOf } from "../api/employeeApi";
import { apiError } from "../api/masterApi";

/* Drivers slice (state.drivers). API: redux/api/employeeApi.ts */

// MODEL
export interface Driver {
    id: number | string;
    authId: number | string;
    name: string;
    mobileNumber: string;
    status: string;
    [key: string]: any;
}

interface DriverState {
    items: Driver[];
    selected: Driver | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: DriverState = {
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
export const getAllDrivers = createAsyncThunk<Driver[], void, ThunkConfig>(
    "drivers/getAll",
    async (_, { rejectWithValue }) => {
        try {
            const rows = await employeeApi.list(roleIdOf("Driver"));
            return rows.map((d: any) => ({ ...d, id: d.id ?? `USR-${d.authId}` }));
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load drivers"));
        }
    }
);

// SLICE
const DriverSlice = createSlice({
    name: "drivers",
    initialState,
    reducers: {
        clearSelectedDriver(state) {
            state.selected = null;
        },
        clearDriverError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllDrivers.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllDrivers.fulfilled, (state, action: PayloadAction<Driver[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllDrivers.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load drivers";
            });
    },
});

export const { clearSelectedDriver, clearDriverError } = DriverSlice.actions;
export default DriverSlice.reducer;
