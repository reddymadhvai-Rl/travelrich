import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, salaryTypesApi } from "../../api/masterApi";

/* Salary types slice (state.salaryTypes). API: redux/api/masterApi.ts */

// MODEL
export interface SalaryType {
    id: number | string;
    name: string;
    description?: string;
    status: "Active" | "Inactive";
}

interface SalaryTypeState {
    items: SalaryType[];
    selected: SalaryType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: SalaryTypeState = {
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
export const getAllSalaryTypes = createAsyncThunk<SalaryType[], void, ThunkConfig>(
    "salaryTypes/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await salaryTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load salary types"));
        }
    }
);

// SLICE
const SalaryTypeSlice = createSlice({
    name: "salaryTypes",
    initialState,
    reducers: {
        clearSelectedSalaryType(state) {
            state.selected = null;
        },
        clearSalaryTypeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllSalaryTypes.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllSalaryTypes.fulfilled, (state, action: PayloadAction<SalaryType[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllSalaryTypes.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load salary types";
            });
    },
});

export const { clearSelectedSalaryType, clearSalaryTypeError } = SalaryTypeSlice.actions;
export default SalaryTypeSlice.reducer;
