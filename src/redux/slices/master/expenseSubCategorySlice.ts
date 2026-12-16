import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, expenseSubCategoriesApi } from "../../api/masterApi";
import { getAllExpenseCategories } from "./expenseCategorySlice";

/* Expense Sub Category – Master Data slice (state.master.expenseSubCategories).
   Rows are loaded from the API; create / update / delete refresh the list once the server has answered.
   Toasts and loading spinners are handled by <DataPage master="expenseSubCategories" />. */

// MODEL
export interface ExpenseSubCategory {
    id: number | string;
    expenseCategoryId?: number | string;
    expenseCategory?: string;      // name (shown in the form / table)
    expenseSubCategory: string;
    status: "Active" | "Inactive";
    createdAt?: string;
    updatedAt?: string;
}

interface ExpenseSubCategoryState {
    items: ExpenseSubCategory[];
    selected: ExpenseSubCategory | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null; // row being deleted / cancelled / restored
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

/* the form holds the category NAME; the API wants expenseCategoryId */
const ensureCategories = async (dispatch: any, getState: any) => {
    if (!getState().master.expenseCategories.loaded) await dispatch(getAllExpenseCategories());
};
const withCategoryId = (getState: any, form: Partial<ExpenseSubCategory>) => {
    const name = String(form.expenseCategory ?? "").trim().toLowerCase();
    const cat = getState().master.expenseCategories.items.find((c: any) => String(c.expenseCategory ?? "").trim().toLowerCase() === name);
    if (cat?.id === undefined) throw new Error("Selected expense category was not found");
    return { ...form, expenseCategoryId: cat.id };
};
const fail = (error: any, fallback: string) => (error?.response ? apiError(error, fallback) : error?.message || fallback);

// THUNKS
export const getAllExpenseSubCategories = createAsyncThunk<ExpenseSubCategory[], void, ThunkConfig>(
    "master/expenseSubCategories/fetchAll",
    async (_, { dispatch, getState, rejectWithValue }) => {
        try {
            const rows = await expenseSubCategoriesApi.list();
            if (!rows.some((r: any) => !r.expenseCategory)) return rows;
            await ensureCategories(dispatch, getState);
            const cats = (getState() as any).master.expenseCategories.items;
            return rows.map((r: any) => ({
                ...r,
                expenseCategory: r.expenseCategory || cats.find((c: any) => String(c.id) === String(r.expenseCategoryId))?.expenseCategory || "",
            }));
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load expense sub categories"));
        }
    }
);

export const getExpenseSubCategoryById = createAsyncThunk<ExpenseSubCategory, number | string, ThunkConfig>(
    "master/expenseSubCategories/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await expenseSubCategoriesApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load record"));
        }
    }
);

export const createExpenseSubCategory = createAsyncThunk<any, Partial<ExpenseSubCategory>, ThunkConfig>(
    "master/expenseSubCategories/create",
    async (formData, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureCategories(dispatch, getState);
            const res = await expenseSubCategoriesApi.create(withCategoryId(getState, formData));
            await dispatch(getAllExpenseSubCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(fail(error, "Could not save"));
        }
    }
);

/* row: true = a row action (cancel / restore), so only that row shows a spinner */
export const updateExpenseSubCategory = createAsyncThunk<any, { id: number | string; form: Partial<ExpenseSubCategory>; row?: boolean }, ThunkConfig>(
    "master/expenseSubCategories/update",
    async ({ id, form }, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureCategories(dispatch, getState);
            const res = await expenseSubCategoriesApi.update(id, withCategoryId(getState, form));
            await dispatch(getAllExpenseSubCategories());
            return res;
        } catch (error: any) {
            return rejectWithValue(fail(error, "Could not update"));
        }
    }
);

export const deleteExpenseSubCategory = createAsyncThunk<any, number | string, ThunkConfig>(
    "master/expenseSubCategories/delete",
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
    name: "master_expenseSubCategories",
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

            // GET BY ID
            .addCase(getExpenseSubCategoryById.fulfilled, (state, action: PayloadAction<ExpenseSubCategory>) => {
                state.selected = action.payload;
            })
            .addCase(getExpenseSubCategoryById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Failed to load record";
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
            .addCase(updateExpenseSubCategory.pending, (state, { meta }) => {
                if (meta.arg.row) state.busyId = meta.arg.id;
                else state.saving = true;
            })
            .addCase(updateExpenseSubCategory.fulfilled, (state) => {
                state.saving = false;
                state.busyId = null;
            })
            .addCase(updateExpenseSubCategory.rejected, (state) => {
                state.saving = false;
                state.busyId = null;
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
