import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { companyApi } from "../api/companyApi";
import { apiError } from "../api/masterApi";
import { sameName, ensureLoaded } from "./helpers";
import { getAllRouteLocations } from "./master/routeLocationSlice";

/* Fuel types slice (state.company). API: redux/api/companyApi.ts */

// MODEL
export interface Company {
    id: number | string;
    name: string;
    status: "Active" | "Inactive";
    [key: string]: any;
}

interface CompanyState {
    items: Company[];
    selected: Company | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    assigning: boolean;    // assign companies in progress
    error: string;
}

const initialState: CompanyState = {
    items: [],
    selected: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    assigning: false,
    error: "",
};

type ThunkConfig = { rejectValue: string };

/* the form holds route NAMES, the API wants routeId (from Master Data -> Routes) */
const toIds = async (dispatch: any, getState: any, form: any) => {
    await ensureLoaded(dispatch, getState, { routeLocation: getAllRouteLocations });
    const list = getState().routeLocation.items;
    const routes = form.routes.map((r: any) => {
        const routeId = r.routeId && r.routeName === r.savedName ? r.routeId
            : list.find((x: any) => sameName(x.routeLocationName, r.routeName))?.id;
        if (!routeId) throw new Error(`Route "${r.routeName}" was not found in Master Data`);
        return { ...r, routeId };
    });
    return { ...form, routes };
};
const failText = (error: any, fallback: string) => (error?.response ? apiError(error, fallback) : error?.message || fallback);

// THUNKS
export const getAllCompanies = createAsyncThunk<Company[], void, ThunkConfig>(
    "company/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await companyApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load companies"));
        }
    }
);

export const createCompany = createAsyncThunk<any, Partial<Company>, ThunkConfig>(
    "company/create",
    async (form, { dispatch, getState, rejectWithValue }) => {
        try {
            const res = await companyApi.create(await toIds(dispatch, getState, form));
            await dispatch(getAllCompanies());
            return res;
        } catch (error: any) {
            return rejectWithValue(failText(error, "Could not save"));
        }
    }
);

export const updateCompany = createAsyncThunk<any, { id: number | string; form: Partial<Company> }, ThunkConfig>(
    "company/update",
    async ({ id, form }, { dispatch, getState, rejectWithValue }) => {
        try {
            const res = await companyApi.update(id, await toIds(dispatch, getState, form));
            await dispatch(getAllCompanies());
            return res;
        } catch (error: any) {
            return rejectWithValue(failText(error, "Could not update"));
        }
    }
);

export const deleteCompany = createAsyncThunk<any, number | string, ThunkConfig>(
    "company/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await companyApi.remove(id);
            await dispatch(getAllCompanies());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

export const getCompanyById = createAsyncThunk<Company, number | string, ThunkConfig>(
    "company/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await companyApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load company details"));
        }
    }
);

export const getAssignedCompanies = createAsyncThunk<any, number | string, ThunkConfig>(
    "company/getAssigned",
    async (userId, { rejectWithValue }) => {
        try {
            return await companyApi.getAssigned(userId);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load assigned companies"));
        }
    }
);

export const assignCompanies = createAsyncThunk<any, { userId: number | string; companyIds: number[] }, ThunkConfig>(
    "company/assign",
    async ({ userId, companyIds }, { rejectWithValue }) => {
        try {
            return await companyApi.assign(userId, companyIds);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not assign companies"));
        }
    }
);

// SLICE
const CompanySlice = createSlice({
    name: "company",
    initialState,
    reducers: {
        clearSelectedCompany(state) {
            state.selected = null;
        },
        clearCompanyError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllCompanies.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllCompanies.fulfilled, (state, action: PayloadAction<Company[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllCompanies.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load companies";
            })

            // GET BY ID
            .addCase(getCompanyById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(getCompanyById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Could not load company details";
            })

            // ASSIGN
            .addCase(assignCompanies.pending, (state) => {
                state.assigning = true;
            })
            .addCase(assignCompanies.fulfilled, (state) => {
                state.assigning = false;
            })
            .addCase(assignCompanies.rejected, (state) => {
                state.assigning = false;
            })

            // CREATE
            .addCase(createCompany.pending, (state) => {
                state.saving = true;
            })
            .addCase(createCompany.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createCompany.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateCompany.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateCompany.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateCompany.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteCompany.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteCompany.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteCompany.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedCompany, clearCompanyError } = CompanySlice.actions;
export default CompanySlice.reducer;
