import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, expenseTypesApi } from "../../api/masterApi";

/* Expense Type – Master Data slice (state.master.expenseTypes).
   Rows are loaded from the API; create / update / delete refresh the list once the server has answered.
   Toasts and loading spinners are handled by <DataPage master="expenseTypes" />. */

// MODEL
export interface ExpenseType {
    id: number | string;
    expenseType: string;
    status: "Active" | "Inactive";
    createdAt?: string;
    updatedAt?: string;
}

interface ExpenseTypeState {
    items: ExpenseType[];
    selected: ExpenseType | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null; // row being deleted / cancelled / restored
    error: string;
}

const initialState: ExpenseTypeState = {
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
export const getAllExpenseTypes = createAsyncThunk<ExpenseType[], void, ThunkConfig>(
    "master/expenseTypes/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await expenseTypesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load expense types"));
        }
    }
);

export const getExpenseTypeById = createAsyncThunk<ExpenseType, number | string, ThunkConfig>(
    "master/expenseTypes/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await expenseTypesApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load record"));
        }
    }
);

export const createExpenseType = createAsyncThunk<any, Partial<ExpenseType>, ThunkConfig>(
    "master/expenseTypes/create",
    async (formData, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseTypesApi.create(formData);
            await dispatch(getAllExpenseTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

/* row: true = a row action (cancel / restore), so only that row shows a spinner */
export const updateExpenseType = createAsyncThunk<any, { id: number | string; form: Partial<ExpenseType>; row?: boolean }, ThunkConfig>(
    "master/expenseTypes/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseTypesApi.update(id, form);
            await dispatch(getAllExpenseTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteExpenseType = createAsyncThunk<any, number | string, ThunkConfig>(
    "master/expenseTypes/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseTypesApi.remove(id);
            await dispatch(getAllExpenseTypes());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const ExpenseTypeSlice = createSlice({
    name: "master_expenseTypes",
    initialState,
    reducers: {
        clearSelectedExpenseType(state) {
            state.selected = null;
        },
        clearExpenseTypeError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllExpenseTypes.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllExpenseTypes.fulfilled, (state, action: PayloadAction<ExpenseType[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllExpenseTypes.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load expense types";
            })

            // GET BY ID
            .addCase(getExpenseTypeById.fulfilled, (state, action: PayloadAction<ExpenseType>) => {
                state.selected = action.payload;
            })
            .addCase(getExpenseTypeById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Failed to load record";
            })

            // CREATE
            .addCase(createExpenseType.pending, (state) => {
                state.saving = true;
            })
            .addCase(createExpenseType.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createExpenseType.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateExpenseType.pending, (state, { meta }) => {
                if (meta.arg.row) state.busyId = meta.arg.id;
                else state.saving = true;
            })
            .addCase(updateExpenseType.fulfilled, (state) => {
                state.saving = false;
                state.busyId = null;
            })
            .addCase(updateExpenseType.rejected, (state) => {
                state.saving = false;
                state.busyId = null;
            })

            // DELETE
            .addCase(deleteExpenseType.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteExpenseType.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteExpenseType.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedExpenseType, clearExpenseTypeError } = ExpenseTypeSlice.actions;
export default ExpenseTypeSlice.reducer;
