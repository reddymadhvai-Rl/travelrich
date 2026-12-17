import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, licenseTypesApi } from "../../api/masterApi";

/* License types slice (state.licenseTypes). API: redux/api/masterApi.ts */

// MODEL
export interface LicenseType {
    id: number | string;
    name: string;
    description?: string;
    status: "Active" | "Inactive";
}

interface LicenseTypeState {
    items: LicenseType[];
    selected: LicenseType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: LicenseTypeState = {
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
export const getAllLicenseTypes = createAsyncThunk<LicenseType[], void, ThunkConfig>(
    "licenseTypes/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await licenseTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load license types"));
        }
    }
);

// SLICE
const LicenseTypeSlice = createSlice({
    name: "licenseTypes",
    initialState,
    reducers: {
        clearSelectedLicenseType(state) {
            state.selected = null;
        },
        clearLicenseTypeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllLicenseTypes.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllLicenseTypes.fulfilled, (state, action: PayloadAction<LicenseType[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllLicenseTypes.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load license types";
            });
    },
});

export const { clearSelectedLicenseType, clearLicenseTypeError } = LicenseTypeSlice.actions;
export default LicenseTypeSlice.reducer;
