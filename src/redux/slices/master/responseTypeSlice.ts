import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, responseTypesApi } from "../../api/masterApi";

/* Response types slice (state.responseTypes). API: redux/api/masterApi.ts */

// MODEL
export interface ResponseType {
    id: number | string;
    title: string;
    status: "Active" | "Inactive";
}

interface ResponseTypeState {
    items: ResponseType[];
    selected: ResponseType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: ResponseTypeState = {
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
export const getAllResponseTypes = createAsyncThunk<ResponseType[], void, ThunkConfig>(
    "responseTypes/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await responseTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load response types"));
        }
    }
);

export const getResponseTypeById = createAsyncThunk<ResponseType, number | string, ThunkConfig>(
    "responseTypes/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await responseTypesApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load response type details"));
        }
    }
);

export const createResponseType = createAsyncThunk<any, Partial<ResponseType>, ThunkConfig>(
    "responseTypes/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await responseTypesApi.create(form);
            await dispatch(getAllResponseTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateResponseType = createAsyncThunk<any, { id: number | string; form: Partial<ResponseType> }, ThunkConfig>(
    "responseTypes/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await responseTypesApi.update(id, form);
            await dispatch(getAllResponseTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteResponseType = createAsyncThunk<any, number | string, ThunkConfig>(
    "responseTypes/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await responseTypesApi.remove(id);
            await dispatch(getAllResponseTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const ResponseTypeSlice = createSlice({
    name: "responseTypes",
    initialState,
    reducers: {
        clearSelectedResponseType(state) {
            state.selected = null;
        },
        clearResponseTypeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllResponseTypes.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllResponseTypes.fulfilled, (state, action: PayloadAction<ResponseType[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllResponseTypes.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load response types";
            })

            // GET BY ID
            .addCase(getResponseTypeById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(getResponseTypeById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Could not load response type details";
            })

            // CREATE
            .addCase(createResponseType.pending, (state) => {
                state.saving = true;
            })
            .addCase(createResponseType.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createResponseType.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateResponseType.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateResponseType.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateResponseType.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteResponseType.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteResponseType.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteResponseType.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedResponseType, clearResponseTypeError } = ResponseTypeSlice.actions;
export default ResponseTypeSlice.reducer;
