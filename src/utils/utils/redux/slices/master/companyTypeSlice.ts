import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, companyTypesApi } from "../../api/masterApi";

/* Company types slice (state.companyTypes). API: redux/api/masterApi.ts */

// MODEL
export interface CompanyType {
    id: number | string;
    name: string;
    description?: string;
    status: "Active" | "Inactive";
}

interface CompanyTypeState {
    items: CompanyType[];
    selected: CompanyType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: CompanyTypeState = {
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
export const getAllCompanyTypes = createAsyncThunk<CompanyType[], void, ThunkConfig>(
    "companyTypes/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await companyTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load company types"));
        }
    }
);

// SLICE
const CompanyTypeSlice = createSlice({
    name: "companyTypes",
    initialState,
    reducers: {
        clearSelectedCompanyType(state) {
            state.selected = null;
        },
        clearCompanyTypeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllCompanyTypes.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllCompanyTypes.fulfilled, (state, action: PayloadAction<CompanyType[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllCompanyTypes.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load company types";
            });
    },
});

export const { clearSelectedCompanyType, clearCompanyTypeError } = CompanyTypeSlice.actions;
export default CompanyTypeSlice.reducer;
