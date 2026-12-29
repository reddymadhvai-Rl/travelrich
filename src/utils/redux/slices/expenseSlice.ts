import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { expensesApi } from "../api/expensesApi";
import { apiError } from "../api/masterApi";
import { sameName, ensureLoaded } from "./helpers";
import { getAllExpenseCategories } from "./master/expenseCategorySlice";
import { getAllExpenseSubCategories } from "./master/expenseSubCategorySlice";
import { getAllExpenseHeads } from "./master/expenseHeadSlice";
import { getAllUsers } from "./userSlice";

/* Expenses slice (state.expenses). API: redux/api/expensesApi.ts */

// MODEL
export interface Expense {
    id: number | string;
    title: string;
    paidDate: string;
    paidAmount: number;
    status: string;
    [key: string]: any;
}

interface ExpenseState {
    items: Expense[];
    selected: Expense | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: ExpenseState = {
    items: [],
    selected: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

/* the form holds NAMES (category / sub category / head / spent by), the API wants ids */
const ensureLookups = (dispatch: any, getState: any) =>
    ensureLoaded(dispatch, getState, { expenseCategories: getAllExpenseCategories, expenseSubCategories: getAllExpenseSubCategories, expenseHeads: getAllExpenseHeads, users: getAllUsers });
const toIds = (state: any, form: any) => {
    const cat = state.expenseCategories.items.find((c: any) => sameName(c.expenseCategory, form.expenseCategory));
    if (cat?.id === undefined) throw new Error("Selected expense category was not found");
    const sub = state.expenseSubCategories.items.find(
        (s: any) => sameName(s.expenseSubCategory, form.expenseSubCategory) && (String(s.expenseCategoryId) === String(cat.id) || sameName(s.expenseCategory, form.expenseCategory))
    );
    if (sub?.id === undefined) throw new Error("Selected expense sub category was not found under this category");
    const head = state.expenseHeads.items.find(
        (h: any) => sameName(h.title, form.expenseHead) && (String(h.expenseSubCategoryId) === String(sub.id) || sameName(h.expenseSubCategory, form.expenseSubCategory))
    );
    if (head?.id === undefined) throw new Error("Selected expense head was not found under this sub category");
    let spendBy: number | string = "";
    if (form.spendBy) {
        const user = state.users.items.find((x: any) => sameName(x.name, form.spendBy));
        if (user?.id === undefined) throw new Error("Selected employee was not found");
        spendBy = user.id;
    }
    return { ...form, expenseCategoryId: cat.id, expenseSubCategoryId: sub.id, expenseHeadId: head.id, spendBy };
};

// THUNKS
export const getAllExpenses = createAsyncThunk<Expense[], void, ThunkConfig>(
    "expenses/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await expensesApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load expenses"));
        }
    }
);

export const getExpenseById = createAsyncThunk<Expense, number | string, ThunkConfig>(
    "expenses/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await expensesApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load expense details"));
        }
    }
);

export const createExpense = createAsyncThunk<any, Partial<Expense>, ThunkConfig>(
    "expenses/create",
    async (form, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await expensesApi.create(toIds(getState(), form));
            await dispatch(getAllExpenses());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not save") : error?.message || "Could not save");
        }
    }
);

export const updateExpense = createAsyncThunk<any, { id: number | string; form: Partial<Expense> }, ThunkConfig>(
    "expenses/update",
    async ({ id, form }, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await expensesApi.update(id, toIds(getState(), form));
            await dispatch(getAllExpenses());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not update") : error?.message || "Could not update");
        }
    }
);

export const deleteExpense = createAsyncThunk<any, number | string, ThunkConfig>(
    "expenses/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await expensesApi.remove(id);
            await dispatch(getAllExpenses());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

export const approveExpense = createAsyncThunk<any, number | string, ThunkConfig>(
    "expenses/approveExpense",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await expensesApi.approve(id);
            await dispatch(getAllExpenses());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not approve the expense"));
        }
    }
);

export const rejectExpense = createAsyncThunk<any, { id: number | string; remarks: string }, ThunkConfig>(
    "expenses/rejectExpense",
    async ({ id, remarks }, { dispatch, rejectWithValue }) => {
        try {
            const res = await expensesApi.reject(id, remarks);
            await dispatch(getAllExpenses());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not reject the expense"));
        }
    }
);

// SLICE
const ExpenseSlice = createSlice({
    name: "expenses",
    initialState,
    reducers: {
        clearSelectedExpense(state) {
            state.selected = null;
        },
        clearExpenseError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllExpenses.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllExpenses.fulfilled, (state, action: PayloadAction<Expense[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllExpenses.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load expenses";
            })

            // GET BY ID
            .addCase(getExpenseById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(getExpenseById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Could not load expense details";
            })

            // CREATE
            .addCase(createExpense.pending, (state) => {
                state.saving = true;
            })
            .addCase(createExpense.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createExpense.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateExpense.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateExpense.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateExpense.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteExpense.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteExpense.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteExpense.rejected, (state) => {
                state.busyId = null;
            })

            // APPROVE
            .addCase(approveExpense.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(approveExpense.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(approveExpense.rejected, (state) => {
                state.busyId = null;
            })

            // REJECT
            .addCase(rejectExpense.pending, (state, { meta }) => {
                state.busyId = meta.arg.id;
            })
            .addCase(rejectExpense.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(rejectExpense.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedExpense, clearExpenseError } = ExpenseSlice.actions;
export default ExpenseSlice.reducer;
