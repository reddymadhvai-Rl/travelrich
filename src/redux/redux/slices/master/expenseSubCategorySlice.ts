import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, expenseSubCategoriesApi } from "../../api/masterApi";
import { sameName, nameById, ensureLoaded } from "../helpers";
import { getAllExpenseCategories } from "./expenseCategorySlice";

/* Expense sub categories slice (state.expenseSubCategories). API: redux/api/masterApi.ts */

// MODEL
export interface ExpenseSubCategory {
    id: number | string;
    expenseSubCategory: string;
    expenseCategory?: string;
    expenseCategoryId?: number | string;
    status: "Active" | "Inactive";
}

interface ExpenseSubCategoryState {
    items: ExpenseSubCategory[];
    selected: ExpenseSubCategory | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: ExpenseSubCategoryState = {
    items: [],
    selected: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

/* the form holds the category NAME, the API wants expenseCategoryId */
const ensureLookups = (dispatch: any, getState: any) => ensureLoaded(dispatch, getState, { expenseCategories: getAllExpenseCategories });
const toIds = (state: any, form: Partial<ExpenseSubCategory>) => {
    const cat = state.expenseCategories.items.find((c: any) => sameName(c.expenseCategory, form.expenseCategory));
    if (cat?.id === undefined) throw new Error("Selected expense category was not found");
    return { ...form, expenseCategoryId: cat.id };
};

// THUNKS
export const getAllExpenseSubCategories = createAsyncThunk<ExpenseSubCategory[], void, ThunkConfig>(
    "expenseSubCategories/getAll",
    async (_, { dispatch, getState, rejectWithValue }) => {
        try {
            const rows = await expenseSubCategoriesApi.list();
            if (rows.every((r: any) => r.expenseCategory)) return rows;
            await ensureLookups(dispatch, getState);
            const cats = (getState() as any).expenseCategories.items;
            return rows.map((r: any) => ({ ...r, expenseCategory: r.expenseCategory || nameById(cats, r.expenseCategoryId, "expenseCategory") }));
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load expense sub categories"));
        }
    }
);

export const createExpenseSubCategory = createAsyncThunk<any, Partial<ExpenseSubCategory>, ThunkConfig>(
    "expenseSubCategories/create",
    async (form, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await expenseSubCategoriesApi.create(toIds(getState(), form));
            await dispatch(getAllExpenseSubCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not save") : error?.message || "Could not save");
        }
    }
);

export const updateExpenseSubCategory = createAsyncThunk<any, { id: number | string; form: Partial<ExpenseSubCategory> }, ThunkConfig>(
    "expenseSubCategories/update",
    async ({ id, form }, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await expenseSubCategoriesApi.update(id, toIds(getState(), form));
            await dispatch(getAllExpenseSubCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not update") : error?.message || "Could not update");
        }
    }
);

export const deleteExpenseSubCategory = createAsyncThunk<any, number | string, ThunkConfig>(
    "expenseSubCategories/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await expenseSubCategoriesApi.remove(id);
            await dispatch(getAllExpenseSubCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const ExpenseSubCategorySlice = createSlice({
    name: "expenseSubCategories",
    initialState,
    reducers: {
        clearSelectedExpenseSubCategory(state) {
            state.selected = null;
        },
        clearExpenseSubCategoryError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllExpenseSubCategories.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllExpenseSubCategories.fulfilled, (state, action: PayloadAction<ExpenseSubCategory[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllExpenseSubCategories.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load expense sub categories";
            })

            // CREATE
            .addCase(createExpenseSubCategory.pending, (state) => {
                state.saving = true;
            })
            .addCase(createExpenseSubCategory.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createExpenseSubCategory.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateExpenseSubCategory.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateExpenseSubCategory.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateExpenseSubCategory.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteExpenseSubCategory.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteExpenseSubCategory.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteExpenseSubCategory.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedExpenseSubCategory, clearExpenseSubCategoryError } = ExpenseSubCategorySlice.actions;
export default ExpenseSubCategorySlice.reducer;
