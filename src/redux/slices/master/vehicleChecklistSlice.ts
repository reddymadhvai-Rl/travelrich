import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiError, vehicleChecklistsApi } from "../../api/masterApi";
import { sameName, ensureLoaded } from "../helpers";
import { getAllResponseTypes } from "./responseTypeSlice";

/* Vehicle checklist slice (state.vehicleChecklists). API: redux/api/masterApi.ts */

// MODEL
export interface VehicleChecklist {
    id: number | string;
    particulars: string;
    details: string;               // API: checklistDetails
    responseType?: string;         // API: responseTypeTitle
    responseTypeId?: number | string;
    remarks?: string;
    displayOrder?: number | string;
    status: "Active" | "Inactive";
}

interface VehicleChecklistState {
    items: VehicleChecklist[];
    selected: VehicleChecklist | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: VehicleChecklistState = {
    items: [],
    selected: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

/* the form holds the Response Type TITLE, the API wants responseTypeId */
const ensureLookups = (dispatch: any, getState: any) => ensureLoaded(dispatch, getState, { responseTypes: getAllResponseTypes });
const toIds = (state: any, form: Partial<VehicleChecklist>) => {
    const type = state.responseTypes.items.find((x: any) => sameName(x.title, form.responseType));
    if (type?.id === undefined) throw new Error("Selected response type was not found");
    return { ...form, responseTypeId: type.id };
};

// THUNKS
export const getAllVehicleChecklists = createAsyncThunk<VehicleChecklist[], void, ThunkConfig>(
    "vehicleChecklists/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await vehicleChecklistsApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load checklist items"));
        }
    }
);

export const getVehicleChecklistById = createAsyncThunk<VehicleChecklist, number | string, ThunkConfig>(
    "vehicleChecklists/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await vehicleChecklistsApi.getById(id);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load checklist item details"));
        }
    }
);

export const createVehicleChecklist = createAsyncThunk<any, Partial<VehicleChecklist>, ThunkConfig>(
    "vehicleChecklists/create",
    async (form, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await vehicleChecklistsApi.create(toIds(getState(), form));
            await dispatch(getAllVehicleChecklists());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not save") : error?.message || "Could not save");
        }
    }
);

export const updateVehicleChecklist = createAsyncThunk<any, { id: number | string; form: Partial<VehicleChecklist> }, ThunkConfig>(
    "vehicleChecklists/update",
    async ({ id, form }, { dispatch, getState, rejectWithValue }) => {
        try {
            await ensureLookups(dispatch, getState);
            const res = await vehicleChecklistsApi.update(id, toIds(getState(), form));
            await dispatch(getAllVehicleChecklists());
            return res;
        } catch (error: any) {
            return rejectWithValue(error?.response ? apiError(error, "Could not update") : error?.message || "Could not update");
        }
    }
);

export const deleteVehicleChecklist = createAsyncThunk<any, number | string, ThunkConfig>(
    "vehicleChecklists/delete",
    async (id, { dispatch, rejectWithValue }) => {
        try {
            const res = await vehicleChecklistsApi.remove(id);
            await dispatch(getAllVehicleChecklists());
            return res;
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not delete"));
        }
    }
);

// SLICE
const VehicleChecklistSlice = createSlice({
    name: "vehicleChecklists",
    initialState,
    reducers: {
        clearSelectedVehicleChecklist(state) {
            state.selected = null;
        },
        clearVehicleChecklistError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllVehicleChecklists.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllVehicleChecklists.fulfilled, (state, action: PayloadAction<VehicleChecklist[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllVehicleChecklists.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load checklist items";
            })

            // GET BY ID
            .addCase(getVehicleChecklistById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(getVehicleChecklistById.rejected, (state, action) => {
                state.error = action.payload || action.error.message || "Could not load checklist item details";
            })

            // CREATE
            .addCase(createVehicleChecklist.pending, (state) => {
                state.saving = true;
            })
            .addCase(createVehicleChecklist.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(createVehicleChecklist.rejected, (state) => {
                state.saving = false;
            })

            // UPDATE
            .addCase(updateVehicleChecklist.pending, (state) => {
                state.saving = true;
            })
            .addCase(updateVehicleChecklist.fulfilled, (state) => {
                state.saving = false;
            })
            .addCase(updateVehicleChecklist.rejected, (state) => {
                state.saving = false;
            })

            // DELETE
            .addCase(deleteVehicleChecklist.pending, (state, { meta }) => {
                state.busyId = meta.arg;
            })
            .addCase(deleteVehicleChecklist.fulfilled, (state) => {
                state.busyId = null;
            })
            .addCase(deleteVehicleChecklist.rejected, (state) => {
                state.busyId = null;
            });
    },
});

export const { clearSelectedVehicleChecklist, clearVehicleChecklistError } = VehicleChecklistSlice.actions;
export default VehicleChecklistSlice.reducer;
