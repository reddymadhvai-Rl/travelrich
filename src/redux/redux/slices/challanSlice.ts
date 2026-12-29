import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { challansApi } from "../api/challanApi";
import { apiError } from "../api/masterApi";
import { sameName, ensureLoaded } from "./helpers";
import { getAllChallanTypes } from "./master/challanTypeSlice";
import { getAllVehicles } from "./vehicleSlice";
import { getAllDrivers } from "./driverSlice";

/* Challans slice (state.challans). API: redux/api/challanApi.ts */

// MODEL
export interface Challan {
    id: number | string;
    challanNumber: string;
    challanDate: string;
    vehicle: string;
    driver: string;
    challanType: string;
    fineAmount: number;
    paymentStatus: string;
    [key: string]: any;
}

interface ChallanState {
    items: Challan[];
    selected: Challan | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: ChallanState = {
    items: [],
    selected: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

/* two drivers can share a name, so add the mobile number to tell them apart */
export const driverLabel = (d: any, all: any[]) =>
    all.filter((x) => sameName(x.name, d.name)).length > 1 ? `${d.name} - ${d.mobileNumber || d.authId}` : d.name;
/* "Driver ID No" shown on screen: the employee ID, or the driver's id when there is no employee ID */
export const driverIdNo = (d: any) => String(d?.employeeId || d?.authId || "");
const withDriverLabel = (row: any, drivers: any[]) => {
    const d = drivers.find((x) => String(x.authId) === String(row.driverId));
    return d ? { ...row, driver: driverLabel(d, drivers), driverNo: driverIdNo(d) } : row;
};

/* the form holds NAMES, the API wants ids. driverId = the driver's login id (authId) – confirm with the backend */
const ensureLookups = (dispatch: any, getState: any) =>
    ensureLoaded(dispatch, getState, { vehicles: getAllVehicles, drivers: getAllDrivers, challanTypes: getAllChallanTypes });
const toIds = (state: any, form: any) => {
    /* fallback: an old record may point to a vehicle / driver / type that is no longer in the lists */
    const savedId = (nameKey: string, idKey: string) => state.challans.items.find((r: any) => r[nameKey] === form[nameKey])?.[idKey];
    const drivers = state.drivers.items;
    const vehicleId = state.vehicles.items.find((v: any) => v.regNo === form.vehicle)?.id ?? savedId("vehicle", "vehicleId");
    const driverId = drivers.find((d: any) => driverLabel(d, drivers) === form.driver)?.authId ?? savedId("driver", "driverId");
    const challanTypeId = state.challanTypes.items.find((c: any) => sameName(c.title, form.challanType))?.id ?? savedId("challanType", "challanTypeId");
    if (vehicleId === undefined) throw new Error("Selected vehicle was not found");
    if (driverId === undefined) throw new Error("Selected driver was not found");
    if (challanTypeId === undefined) throw new Error("Selected challan type was not found");
    return { ...form, vehicleId, driverId, challanTypeId };
};

// THUNKS
export const getAllChallans = createAsyncThunk<Challan[], void, ThunkConfig>(
    "challans/getAll",
    async (_, { dispatch, getState, rejectWithValue }) => {
        try {
            const rows = await challansApi.list();
            await ensureLookups(dispatch, getState);
            return rows.map((r: any) => withDriverLabel(r, (getState() as any).drivers.items));
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load challans"));
        }
    }
);

export const getChallanById = createAsyncThunk<Challan, number | string, ThunkConfig>(
    "challans/getById",
    async (id, { getState, rejectWithValue }) => {
        try {
            return withDriverLabel(await challansApi.getById(id), (getState() as any).drivers.items);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load challan details"));
        }
    }
);

export const createChallan = createAsyncThunk<any, Partial<Challan>, ThunkConfig>(
    "challans/create",
    async (form, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await challansApi.create(toIds(getState(), form));
            await dispatch(getAllChallans());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not save") : error?.message || "Could not save");
        }
    }
);

export const updateChallan = createAsyncThunk<any, { id: number | string; form: Partial<Challan> }, ThunkConfig>(
    "challans/update",
    async ({ id, form }, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await challansApi.update(id, toIds(getState(), form));
            await dispatch(getAllChallans());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not update") : error?.message || "Could not update");
        }
    }
);

export const deleteChallan = createAsyncThunk<any, number | string, ThunkConfig>(
    "challans/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await challansApi.remove(id);
            await dispatch(getAllChallans());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const ChallanSlice = createSlice({
    name: "challans",
    initialState,
    reducers: {
        clearSelectedChallan(state) {
            state.selected = null;
        },
        clearChallanError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllChallans.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllChallans.fulfilled, (state, action: PayloadAction<Challan[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllChallans.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load challans";
            })

            // GET BY ID
            .addCase(getChallanById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(getChallanById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Could not load challan details";
            })

            // CREATE
            .addCase(createChallan.pending, (state) => {
                state.saving = true;
            })
            .addCase(createChallan.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createChallan.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateChallan.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateChallan.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateChallan.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteChallan.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteChallan.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteChallan.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedChallan, clearChallanError } = ChallanSlice.actions;
export default ChallanSlice.reducer;
