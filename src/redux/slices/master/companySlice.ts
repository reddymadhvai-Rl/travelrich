import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { companyApi } from "../../api/companyApi";
import { apiError } from "../../api/masterApi";
import { getAllRouteLocations } from "./routeLocationSlice";
import { ensureLoaded, nameById } from "../helpers";

/* Companies slice (state.companies). API: redux/api/companyApi.ts */

// MODEL
export interface Company {
    id: number;
    name: string;
    [key: string]: any;
}

interface CompanyState {
    items: Company[];
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    assigning: boolean;    // supervisor assignment in progress
    busyId: number | string | null;  // row being deleted
    error: string;
}

const initialState: CompanyState = {
    items: [],
    loaded: false,
    fetching: false,
    saving: false,
    assigning: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

// THUNKS
export const getAllCompanies = createAsyncThunk<Company[], void, ThunkConfig>(
    "companies/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await companyApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load companies"));
        }
    }
);

/* full record (routes + penalties). Missing route names are filled from Master Data -> Routes */
export const getCompanyById = createAsyncThunk<Company, number | string, ThunkConfig>(
    "companies/getById",
    async (id, { dispatch, getState, rejectWithValue }) => {
        try {
            const company: any = await companyApi.getById(id);
            await ensureLoaded(dispatch, getState, { routeLocation: getAllRouteLocations });
            const places = (getState() as any).routeLocation.items;
            return {
                ...company,
                routes: company.routes.map((r: any) => ({ ...r, routeName: r.routeName || nameById(places, r.routeId, "routeLocationName") })),
            };
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load company"));
        }
    }
);

export const createCompany = createAsyncThunk<any, Record<string, any>, ThunkConfig>(
    "companies/create",
    async (form, { dispatch, rejectWithValue }) => {
        try {
            const res = await companyApi.create(form);
            await dispatch(getAllCompanies());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not save"));
        }
    }
);

export const updateCompany = createAsyncThunk<any, { id: number | string; form: Record<string, any> }, ThunkConfig>(
    "companies/update",
    async ({ id, form }, { dispatch, rejectWithValue }) => {
        try {
            const res = await companyApi.update(id, form);
            await dispatch(getAllCompanies());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not update"));
        }
    }
);

export const deleteCompany = createAsyncThunk<any, number | string, ThunkConfig>(
    "companies/delete",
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

export const getAssignedCompanies = createAsyncThunk<any, number | string, ThunkConfig>(
    "companies/getAssigned",
    async (userId, { rejectWithValue }) => {
        try {
            return await companyApi.getAssigned(userId);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load assigned companies"));
        }
    }
);

export const assignCompanies = createAsyncThunk<any, { userId: number | string; companyIds: number[] }, ThunkConfig>(
    "companies/assign",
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
    name: "companies",
    initialState,
    reducers: {},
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
            })

            // ASSIGN TO SUPERVISOR
            .addCase(assignCompanies.pending, (state) => {
                state.assigning = true;
            })
            .addCase(assignCompanies.fulfilled, (state) => {
                state.assigning = false;
            })
            .addCase(assignCompanies.rejected, (state) => {
                state.assigning = false;
            });
    },
});

export default CompanySlice.reducer;