import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, supportTitlesApi } from "../../api/masterApi";

/* Support titles slice (state.supportTitles). API: redux/api/masterApi.ts */

// MODEL
export interface SupportTitle {
    id: number | string;
    title: string;
    status: "Active" | "Inactive";
}

interface SupportTitleState {
    items: SupportTitle[];
    selected: SupportTitle | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: SupportTitleState = {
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
export const getAllSupportTitles = createAsyncThunk<SupportTitle[], void, ThunkConfig>(
    "supportTitles/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await supportTitlesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load support titles"));
        }
    }
);

export const createSupportTitle = createAsyncThunk<any, Partial<SupportTitle>, ThunkConfig>(
    "supportTitles/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await supportTitlesApi.create(form);
            await dispatch(getAllSupportTitles());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateSupportTitle = createAsyncThunk<any, { id: number | string; form: Partial<SupportTitle> }, ThunkConfig>(
    "supportTitles/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await supportTitlesApi.update(id, form);
            await dispatch(getAllSupportTitles());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteSupportTitle = createAsyncThunk<any, number | string, ThunkConfig>(
    "supportTitles/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await supportTitlesApi.remove(id);
            await dispatch(getAllSupportTitles());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const SupportTitleSlice = createSlice({
    name: "supportTitles",
    initialState,
    reducers: {
        clearSelectedSupportTitle(state) {
            state.selected = null;
        },
        clearSupportTitleError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllSupportTitles.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllSupportTitles.fulfilled, (state, action: PayloadAction<SupportTitle[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllSupportTitles.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load support titles";
            })

            // CREATE
            .addCase(createSupportTitle.pending, (state) => {
                state.saving = true;
            })
            .addCase(createSupportTitle.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createSupportTitle.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateSupportTitle.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateSupportTitle.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateSupportTitle.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteSupportTitle.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteSupportTitle.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteSupportTitle.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedSupportTitle, clearSupportTitleError } = SupportTitleSlice.actions;
export default SupportTitleSlice.reducer;
