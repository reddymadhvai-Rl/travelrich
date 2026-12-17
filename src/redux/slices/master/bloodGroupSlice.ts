import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, bloodGroupsApi } from "../../api/masterApi";

/* Blood groups slice (state.bloodGroups). API: redux/api/masterApi.ts */

// MODEL
export interface BloodGroup {
    id: number | string;
    bloodGroup: string;
    status: "Active" | "Inactive";
}

interface BloodGroupState {
    items: BloodGroup[];
    selected: BloodGroup | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: BloodGroupState = {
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
export const getAllBloodGroups = createAsyncThunk<BloodGroup[], void, ThunkConfig>(
    "bloodGroups/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await bloodGroupsApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load blood groups"));
        }
    }
);

// SLICE
const BloodGroupSlice = createSlice({
    name: "bloodGroups",
    initialState,
    reducers: {
        clearSelectedBloodGroup(state) {
            state.selected = null;
        },
        clearBloodGroupError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllBloodGroups.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllBloodGroups.fulfilled, (state, action: PayloadAction<BloodGroup[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllBloodGroups.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load blood groups";
            });
    },
});

export const { clearSelectedBloodGroup, clearBloodGroupError } = BloodGroupSlice.actions;
export default BloodGroupSlice.reducer;
