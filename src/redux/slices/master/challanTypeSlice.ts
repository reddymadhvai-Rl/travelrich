import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { challanTypesApi } from "../../api/challanApi";
import { apiError } from "../../api/masterApi";

/* Challan types slice (state.challanTypes). API: redux/api/challanApi.ts */

// MODEL
export interface ChallanType {
    id: number | string;
    title: string;
    status: "Active" | "Inactive";
}

interface ChallanTypeState {
    items: ChallanType[];
    selected: ChallanType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: ChallanTypeState = {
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
export const getAllChallanTypes = createAsyncThunk<ChallanType[], void, ThunkConfig>(
    "challanTypes/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await challanTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load challan types"));
        }
    }
);

export const getChallanTypeById = createAsyncThunk<ChallanType, number | string, ThunkConfig>(
    "challanTypes/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await challanTypesApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load challan type details"));
        }
    }
);

export const createChallanType = createAsyncThunk<any, Partial<ChallanType>, ThunkConfig>(
    "challanTypes/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await challanTypesApi.create(form);
            await dispatch(getAllChallanTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateChallanType = createAsyncThunk<any, { id: number | string; form: Partial<ChallanType> }, ThunkConfig>(
    "challanTypes/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await challanTypesApi.update(id, form);
            await dispatch(getAllChallanTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteChallanType = createAsyncThunk<any, number | string, ThunkConfig>(
    "challanTypes/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await challanTypesApi.remove(id);
            await dispatch(getAllChallanTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const ChallanTypeSlice = createSlice({
    name: "challanTypes",
    initialState,
    reducers: {
        clearSelectedChallanType(state) {
            state.selected = null;
        },
        clearChallanTypeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllChallanTypes.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllChallanTypes.fulfilled, (state, action: PayloadAction<ChallanType[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllChallanTypes.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load challan types";
            })

            // GET BY ID
            .addCase(getChallanTypeById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(getChallanTypeById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Could not load challan type details";
            })

            // CREATE
            .addCase(createChallanType.pending, (state) => {
                state.saving = true;
            })
            .addCase(createChallanType.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createChallanType.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateChallanType.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateChallanType.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateChallanType.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteChallanType.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteChallanType.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteChallanType.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedChallanType, clearChallanTypeError } = ChallanTypeSlice.actions;
export default ChallanTypeSlice.reducer;
