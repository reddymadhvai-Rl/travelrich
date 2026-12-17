import { combineReducers, createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  apiError, fuelTypesApi, vehicleCategoryApi, vehicleMakeApi, expenseHeadsApi, expenseSubCategoriesApi,
  expenseCategoriesApi, vehicleModelsApi, leaveTypesApi, supportTitlesApi,
  maritalStatusesApi, bloodGroupsApi, companyTypesApi,
  licenseTypesApi, salaryTypesApi,
} from "../api/masterApi";
import { siteLocationApi } from "../api/siteLocationApi";
import { leavesApi } from "../api/leavesApi";
import { expensesApi } from "../api/expensesApi";
import { usersApi } from "../api/usersApi";

/* Master Data – ONE slice factory for every master (state.master.<name>).
   Rows are loaded from the API; create / update / delete reload the list once the server has answered.
   Toasts and loading spinners are handled by <DataPage master="<name>" />. */

const initialState = {
  items: [] as any[],
  loaded: false,   // list has been loaded at least once
  fetching: false, // list is loading
  saving: false,   // add / update in progress
  busyId: null as number | string | null, // row being deleted
  error: "",
};

/* label: used in error messages. opts.prepare(form, thunkApi) -> form sent to the API.
   opts.complete(rows, thunkApi) -> rows shown on screen. */
function createMaster(name: string, api: any, label: string, opts: any = {}) {
  const thunk = (action: string, run: (arg: any, t: any) => Promise<any>, fallback: string) =>
    createAsyncThunk<any, any, { rejectValue: string }>(`master/${name}/${action}`, async (arg, t) => {
      try {
        return await run(arg, t);
      } catch (error: any) {
        /* errors thrown by prepare() have no server response – show their own message */
        return t.rejectWithValue(!error?.response && opts.prepare && error?.message ? error.message : apiError(error, fallback));
      }
    });
  const prepare = async (form: any, t: any) => (opts.prepare ? opts.prepare(form, t) : form);

  const fetchAll = thunk("fetchAll", async (_, t) => {
    const rows = await api.list();
    return opts.complete ? opts.complete(rows, t) : rows;
  }, `Failed to load ${label}`);
  const reloadAfter = async (res: any, t: any) => { await t.dispatch(fetchAll(undefined)); return res; };
  const create = thunk("create", async (form, t) => reloadAfter(await api.create(await prepare(form, t)), t), "Could not save");
  const update = thunk("update", async ({ id, form }, t) => reloadAfter(await api.update(id, await prepare(form, t)), t), "Could not update");
  const remove = thunk("delete", async (id, t) => reloadAfter(await api.remove(id), t), "Could not delete");

  const slice = createSlice({
    name: `master_${name}`,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchAll.pending, (s) => { s.fetching = true; s.error = ""; })
        .addCase(fetchAll.fulfilled, (s, a) => { s.fetching = false; s.loaded = true; s.items = a.payload; })
        .addCase(fetchAll.rejected, (s, a) => { s.fetching = false; s.error = a.payload || a.error.message || `Failed to load ${label}`; })
        .addCase(create.pending, (s) => { s.saving = true; })
        .addCase(create.fulfilled, (s) => { s.saving = false; })
        .addCase(create.rejected, (s) => { s.saving = false; })
        .addCase(update.pending, (s) => { s.saving = true; })
        .addCase(update.fulfilled, (s) => { s.saving = false; })
        .addCase(update.rejected, (s) => { s.saving = false; })
        .addCase(remove.pending, (s, a) => { s.busyId = a.meta.arg; })
        .addCase(remove.fulfilled, (s) => { s.busyId = null; })
        .addCase(remove.rejected, (s) => { s.busyId = null; });
    },
  });

  return { reducer: slice.reducer, actions: { fetchAll, create, update, remove } };
}

/* ---------- Expense Category -> Sub Category -> Head: the forms hold NAMES, the API wants ids ---------- */
const sameName = (a: any, b: any) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
const nameById = (rows: any[], id: any, key: string) => rows.find((r) => String(r.id) === String(id))?.[key] || "";

const fuelTypes = createMaster("fuelTypes", fuelTypesApi, "fuel types");
const vehicleCategory = createMaster("vehicleCategory", vehicleCategoryApi, "vehicle categories");
const vehicleMake = createMaster("vehicleMake", vehicleMakeApi, "vehicle makes");
const leaveTypes = createMaster("leaveTypes", leaveTypesApi, "leave types");
const supportTitles = createMaster("supportTitles", supportTitlesApi, "support titles");
const maritalStatuses = createMaster("maritalStatuses", maritalStatusesApi, "marital statuses");
const bloodGroups = createMaster("bloodGroups", bloodGroupsApi, "blood groups");
const leaves = createMaster("leaves", leavesApi, "leaves");
const companyTypes = createMaster("companyTypes", companyTypesApi, "company types");
const licenseTypes = createMaster("licenseTypes", licenseTypesApi, "license types");
const salaryTypes = createMaster("salaryTypes", salaryTypesApi, "salary types");
const siteLocation = createMaster("siteLocation", siteLocationApi, "site locations");
const expenseCategories = createMaster("expenseCategories", expenseCategoriesApi, "expense categories");

/* loads the lists needed to translate names <-> ids */
const ensureLoaded = async (t: any, lookups: Record<string, any>) => {
  await Promise.all(Object.entries(lookups).map(([name, m]) => !t.getState().master[name].loaded && t.dispatch(m.actions.fetchAll(undefined))));
  return t.getState().master;
};

/* Vehicle Model: the form holds the Make NAME, the API wants vehicleMakeId */
const needMakes = { vehicleMake };
const vehicleModels = createMaster("vehicleModels", vehicleModelsApi, "vehicle models", {
  complete: async (rows: any[], t: any) => {
    if (rows.every((r) => r.vehicleMake)) return rows;
    const m = await ensureLoaded(t, needMakes);
    return rows.map((r) => ({ ...r, vehicleMake: r.vehicleMake || nameById(m.vehicleMake.items, r.vehicleMakeId, "title") }));
  },
  prepare: async (form: any, t: any) => {
    const m = await ensureLoaded(t, needMakes);
    const make = m.vehicleMake.items.find((x: any) => sameName(x.title, form.vehicleMake));
    if (make?.id === undefined) throw new Error("Selected vehicle make was not found");
    return { ...form, vehicleMakeId: make.id };
  },
});

const needCategories = { expenseCategories };
const expenseSubCategories = createMaster("expenseSubCategories", expenseSubCategoriesApi, "expense sub categories", {
  complete: async (rows: any[], t: any) => {
    if (rows.every((r) => r.expenseCategory)) return rows;
    const m = await ensureLoaded(t, needCategories);
    return rows.map((r) => ({ ...r, expenseCategory: r.expenseCategory || nameById(m.expenseCategories.items, r.expenseCategoryId, "expenseCategory") }));
  },
  prepare: async (form: any, t: any) => {
    const m = await ensureLoaded(t, needCategories);
    const cat = m.expenseCategories.items.find((c: any) => sameName(c.expenseCategory, form.expenseCategory));
    if (cat?.id === undefined) throw new Error("Selected expense category was not found");
    return { ...form, expenseCategoryId: cat.id };
  },
});

const needBoth = { expenseCategories, expenseSubCategories };
const expenseHeads = createMaster("expenseHeads", expenseHeadsApi, "expense heads", {
  complete: async (rows: any[], t: any) => {
    if (rows.every((r) => r.expenseCategory && r.expenseSubCategory)) return rows;
    const m = await ensureLoaded(t, needBoth);
    return rows.map((r) => ({
      ...r,
      expenseCategory: r.expenseCategory || nameById(m.expenseCategories.items, r.expenseCategoryId, "expenseCategory"),
      expenseSubCategory: r.expenseSubCategory || nameById(m.expenseSubCategories.items, r.expenseSubCategoryId, "expenseSubCategory"),
    }));
  },
  prepare: async (form: any, t: any) => {
    const m = await ensureLoaded(t, needBoth);
    const cat = m.expenseCategories.items.find((c: any) => sameName(c.expenseCategory, form.expenseCategory));
    const sub = m.expenseSubCategories.items.find(
      (s: any) => sameName(s.expenseSubCategory, form.expenseSubCategory) && (!s.expenseCategory || sameName(s.expenseCategory, form.expenseCategory))
    );
    if (cat?.id === undefined) throw new Error("Selected expense category was not found");
    if (sub?.id === undefined) throw new Error("Selected expense sub category was not found under this category");
    return { ...form, expenseCategoryId: cat.id, expenseSubCategoryId: sub.id };
  },
});

/* Expenses: the form holds NAMES (category / sub category / head), the API wants ids */
const users = createMaster("users", usersApi, "users");
const needExpense = { expenseCategories, expenseSubCategories, expenseHeads, users };
const expenses = createMaster("expenses", expensesApi, "expenses", {
  prepare: async (form: any, t: any) => {
    const m = await ensureLoaded(t, needExpense);
    const cat = m.expenseCategories.items.find((c: any) => sameName(c.expenseCategory, form.expenseCategory));
    if (cat?.id === undefined) throw new Error("Selected expense category was not found");
    const sub = m.expenseSubCategories.items.find(
      (s: any) => sameName(s.expenseSubCategory, form.expenseSubCategory) && (String(s.expenseCategoryId) === String(cat.id) || sameName(s.expenseCategory, form.expenseCategory))
    );
    if (sub?.id === undefined) throw new Error("Selected expense sub category was not found under this category");
    const head = m.expenseHeads.items.find(
      (h: any) => sameName(h.title, form.expenseHead) && (String(h.expenseSubCategoryId) === String(sub.id) || sameName(h.expenseSubCategory, form.expenseSubCategory))
    );
    if (head?.id === undefined) throw new Error("Selected expense head was not found under this sub category");
    let spendBy = "";
    if (form.spendBy) {
      const u = m.users.items.find((x: any) => sameName(x.name, form.spendBy));
      if (u?.id === undefined) throw new Error("Selected employee was not found");
      spendBy = u.id;
    }
    return { ...form, expenseCategoryId: cat.id, expenseSubCategoryId: sub.id, expenseHeadId: head.id, spendBy };
  },
});

const masters = {
  fuelTypes, vehicleCategory, vehicleMake, vehicleModels, expenseHeads, expenseSubCategories,
  expenseCategories, leaveTypes, supportTitles, siteLocation, maritalStatuses, bloodGroups, companyTypes, licenseTypes, salaryTypes, leaves, expenses, users,
};
export type MasterName = keyof typeof masters;

/* same 4 actions for every master, so DataPage can work with any of them */
export const masterActions = Object.fromEntries(Object.entries(masters).map(([k, m]) => [k, m.actions])) as Record<MasterName, typeof fuelTypes.actions>;

export const masterReducer = combineReducers(
  Object.fromEntries(Object.entries(masters).map(([k, m]) => [k, m.reducer])) as Record<MasterName, typeof fuelTypes.reducer>
);

export const selectMaster = (name: MasterName) => (state: any) => state.master[name];
