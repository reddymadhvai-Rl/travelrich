import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, expenseHeadsApi } from "../../api/masterApi";
import { sameName, nameById, ensureLoaded } from "../helpers";
import { getAllExpenseCategories } from "./expenseCategorySlice";
import { getAllExpenseSubCategories } from "./expenseSubCategorySlice";

/* Expense heads slice (state.expenseHeads). API: redux/api/masterApi.ts */

// MODEL
export interface ExpenseHead {
    id: number | string;
    title: string;
    narration?: string;
    expenseCategory?: string;
    expenseSubCategory?: string;
    expenseCategoryId?: number | string;
    expenseSubCategoryId?: number | string;
    status: "Active" | "Inactive";
}

interface ExpenseHeadState {
    items: ExpenseHead[];
    selected: ExpenseHead | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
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

/* the form holds category / sub category NAMES, the API wants their ids */
const ensureLookups = (dispatch: any, getState: any) =>
    ensureLoaded(dispatch, getState, { expenseCategories: getAllExpenseCategories, expenseSubCategories: getAllExpenseSubCategories });
const toIds = (state: any, form: Partial<ExpenseHead>) => {
    const cat = state.expenseCategories.items.find((c: any) => sameName(c.expenseCategory, form.expenseCategory));
    const sub = state.expenseSubCategories.items.find(
        (s: any) => sameName(s.expenseSubCategory, form.expenseSubCategory) && (!s.expenseCategory || sameName(s.expenseCategory, form.expenseCategory))
    );
    if (cat?.id === undefined) throw new Error("Selected expense category was not found");
    if (sub?.id === undefined) throw new Error("Selected expense sub category was not found under this category");
    return { ...form, expenseCategoryId: cat.id, expenseSubCategoryId: sub.id };
};

// THUNKS
export const getAllExpenseHeads = createAsyncThunk<ExpenseHead[], void, ThunkConfig>(
    "expenseHeads/getAll",
    async (_, { dispatch, getState, rejectWithValue }) => {
        try {
            const rows = await expenseHeadsApi.list();
            if (rows.every((r: any) => r.expenseCategory && r.expenseSubCategory)) return rows;
            await ensureLookups(dispatch, getState);
            const s = getState() as any;
            return rows.map((r: any) => ({
                ...r,
                expenseCategory: r.expenseCategory || nameById(s.expenseCategories.items, r.expenseCategoryId, "expenseCategory"),
                expenseSubCategory: r.expenseSubCategory || nameById(s.expenseSubCategories.items, r.expenseSubCategoryId, "expenseSubCategory"),
            }));
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load expense heads"));
        }
    }
);

export const createExpenseHead = createAsyncThunk<any, Partial<ExpenseHead>, ThunkConfig>(
    "expenseHeads/create",
    async (form, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await expenseHeadsApi.create(toIds(getState(), form));
            await dispatch(getAllExpenseHeads());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not save") : error?.message || "Could not save");
        }
    }
);

export const updateExpenseHead = createAsyncThunk<any, { id: number | string; form: Partial<ExpenseHead> }, ThunkConfig>(
    "expenseHeads/update",
    async ({ id, form }, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await expenseHeadsApi.update(id, toIds(getState(), form));
            await dispatch(getAllExpenseHeads());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not update") : error?.message || "Could not update");
        }
    }
);

export const deleteExpenseHead = createAsyncThunk<any, number | string, ThunkConfig>(
    "expenseHeads/delete",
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
    name: "expenseHeads",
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
            .addCase(updateExpenseHead.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateExpenseHead.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateExpenseHead.rejected, (state) => {
                state.saving = false;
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
