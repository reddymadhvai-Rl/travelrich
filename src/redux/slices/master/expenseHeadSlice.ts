import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, expenseHeadsApi } from "../../api/masterApi";

/* Expense Head – Master Data slice (state.master.expenseHeads).
   Rows are loaded from the API; create / update / delete refresh the list once the server has answered.
   Toasts and loading spinners are handled by <DataPage master="expenseHeads" />. */

// MODEL
export interface ExpenseHead {
    id: number | string;
    title: string;
    narration?: string;
    status: "Active" | "Inactive";
    createdAt?: string;
    updatedAt?: string;
}

interface ExpenseHeadState {
    items: ExpenseHead[];
    selected: ExpenseHead | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null; // row being deleted / cancelled / restored
    error: string;
}

const initialState: ExpenseHeadState = {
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
export const getAllExpenseHeads = createAsyncThunk<ExpenseHead[], void, ThunkConfig>(
    "master/expenseHeads/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await expenseHeadsApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load expense heads"));
        }
    }
);

export const getExpenseHeadById = createAsyncThunk<ExpenseHead, number | string, ThunkConfig>(
    "master/expenseHeads/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await expenseHeadsApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load record"));
        }
    }
);

export const createExpenseHead = createAsyncThunk<any, Partial<ExpenseHead>, ThunkConfig>(
    "master/expenseHeads/create",
    async (formData, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseHeadsApi.create(formData);
            await dispatch(getAllExpenseHeads());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

/* row: true = a row action (cancel / restore), so only that row shows a spinner */
export const updateExpenseHead = createAsyncThunk<any, { id: number | string; form: Partial<ExpenseHead>; row?: boolean }, ThunkConfig>(
    "master/expenseHeads/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseHeadsApi.update(id, form);
            await dispatch(getAllExpenseHeads());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteExpenseHead = createAsyncThunk<any, number | string, ThunkConfig>(
    "master/expenseHeads/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseHeadsApi.remove(id);
            await dispatch(getAllExpenseHeads());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const ExpenseHeadSlice = createSlice({
    name: "master_expenseHeads",
    initialState,
    reducers: {
        clearSelectedExpenseHead(state) {
            state.selected = null;
        },
        clearExpenseHeadError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllExpenseHeads.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllExpenseHeads.fulfilled, (state, action: PayloadAction<ExpenseHead[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllExpenseHeads.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load expense heads";
            })

            // GET BY ID
            .addCase(getExpenseHeadById.fulfilled, (state, action: PayloadAction<ExpenseHead>) => {
                state.selected = action.payload;
            })
            .addCase(getExpenseHeadById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Failed to load record";
            })

            // CREATE
            .addCase(createExpenseHead.pending, (state) => {
                state.saving = true;
            })
            .addCase(createExpenseHead.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createExpenseHead.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateExpenseHead.pending, (state, { meta }) => {
                if (meta.arg.row) state.busyId = meta.arg.id;
                else state.saving = true;
            })
            .addCase(updateExpenseHead.fulfilled, (state) => {
                state.saving = false;
                state.busyId = null;
            })
            .addCase(updateExpenseHead.rejected, (state) => {
                state.saving = false;
                state.busyId = null;
            })

            // DELETE
            .addCase(deleteExpenseHead.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteExpenseHead.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteExpenseHead.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedExpenseHead, clearExpenseHeadError } = ExpenseHeadSlice.actions;
export default ExpenseHeadSlice.reducer;
