import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, expenseCategoriesApi } from "../../api/masterApi";

/* Expense categories slice (state.expenseCategories). API: redux/api/masterApi.ts */

// MODEL
export interface ExpenseCategory {
    id: number | string;
    expenseCategory: string;
    status: "Active" | "Inactive";
}

interface ExpenseCategoryState {
    items: ExpenseCategory[];
    selected: ExpenseCategory | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: ExpenseCategoryState = {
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
export const getAllExpenseCategories = createAsyncThunk<ExpenseCategory[], void, ThunkConfig>(
    "expenseCategories/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await expenseCategoriesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load expense categories"));
        }
    }
);

export const createExpenseCategory = createAsyncThunk<any, Partial<ExpenseCategory>, ThunkConfig>(
    "expenseCategories/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseCategoriesApi.create(form);
            await dispatch(getAllExpenseCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateExpenseCategory = createAsyncThunk<any, { id: number | string; form: Partial<ExpenseCategory> }, ThunkConfig>(
    "expenseCategories/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseCategoriesApi.update(id, form);
            await dispatch(getAllExpenseCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteExpenseCategory = createAsyncThunk<any, number | string, ThunkConfig>(
    "expenseCategories/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseCategoriesApi.remove(id);
            await dispatch(getAllExpenseCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const ExpenseCategorySlice = createSlice({
    name: "expenseCategories",
    initialState,
    reducers: {
        clearSelectedExpenseCategory(state) {
            state.selected = null;
        },
        clearExpenseCategoryError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllExpenseCategories.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllExpenseCategories.fulfilled, (state, action: PayloadAction<ExpenseCategory[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllExpenseCategories.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load expense categories";
            })

            // CREATE
            .addCase(createExpenseCategory.pending, (state) => {
                state.saving = true;
            })
            .addCase(createExpenseCategory.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createExpenseCategory.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateExpenseCategory.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateExpenseCategory.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateExpenseCategory.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteExpenseCategory.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteExpenseCategory.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteExpenseCategory.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedExpenseCategory, clearExpenseCategoryError } = ExpenseCategorySlice.actions;
export default ExpenseCategorySlice.reducer;
