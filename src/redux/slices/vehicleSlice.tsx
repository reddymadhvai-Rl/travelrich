import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { toast } from "../../components/Toast";
import { vehicleApi, ListParams } from "../api/vehicleApi";

/* Vehicle slice – same style as the State slice: one thunk per API call, toast on success / error,
   and extraReducers that keep the list in sync.

   Expected list response:  { data: { vehicles: [...], pagination: { total, pages, page } } }
   (change the mapping in getAllVehicles.fulfilled if your backend returns something else) */

// MODEL
export interface Vehicle {
  id: number;
  regNo?: string;
  type?: string;
  status?: string | number;
  [key: string]: unknown;
}

interface Pagination {
  total: number;
  pages: number;
  page: number;
}

interface VehicleState {
  loading: boolean;
  VehicleList: Vehicle[];
  selectedVehicle: Vehicle | null;
  error: string | null;
  pagination: Pagination;
}

const initialState: VehicleState = {
  loading: false,
  VehicleList: [],
  selectedVehicle: null,
  error: null,
  pagination: { total: 0, pages: 1, page: 1 },
};

const msg = (error: any, fallback: string) => error.response?.data?.message || fallback;

// THUNKS
export const createVehicle = createAsyncThunk<Vehicle, Record<string, unknown>>("vehicle/create", async (formData, { rejectWithValue }) => {
  try {
    const response = await vehicleApi.create(formData);
    toast.success(response.data.message);
    return response.data.data;
  } catch (error: any) {
    toast.error(msg(error, "Something went wrong"));
    return rejectWithValue(error.response?.data?.message);
  }
});

/* params: { page, status, search } */
export const getAllVehicles = createAsyncThunk<any, ListParams | void>(
  "vehicle/getAll",
  async (params = { page: 1, status: 1, search: "" }, { rejectWithValue }) => {
    try {
      const response = await vehicleApi.list(params as ListParams);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const getVehicleById = createAsyncThunk<Vehicle, number>("vehicle/getById", async (id, { rejectWithValue }) => {
  try {
    const response = await vehicleApi.getById(id);
    return response.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message);
  }
});

/* arg: { id, updateData } */
export const updateVehicle = createAsyncThunk<Vehicle, { id: number; updateData: Record<string, unknown> }>("vehicle/update", async ({ id, updateData }, { rejectWithValue }) => {
  try {
    const response = await vehicleApi.update(id, updateData);
    toast.success(response.data.message);
    return response.data.data;
  } catch (error: any) {
    toast.error(msg(error, "Failed to update Vehicle"));
    return rejectWithValue(error.response?.data?.message);
  }
});

export const deleteVehicle = createAsyncThunk<number, number>("vehicle/delete", async (id, { rejectWithValue }) => {
  try {
    const response = await vehicleApi.remove(id);
    toast.success(response.data.message);
    return id;
  } catch (error: any) {
    toast.error(msg(error, "Failed to delete Vehicle"));
    return rejectWithValue(error.response?.data?.message);
  }
});

// SLICE
const VehicleSlice = createSlice({
  name: "vehicle",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // CREATE
      .addCase(createVehicle.pending, (state) => { state.loading = true; })
      .addCase(createVehicle.fulfilled, (state, action: PayloadAction<Vehicle>) => {
        state.loading = false;
        state.VehicleList.unshift(action.payload);
      })
      .addCase(createVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // GET ALL
      .addCase(getAllVehicles.pending, (state) => { state.loading = true; })
      .addCase(getAllVehicles.fulfilled, (state, action) => {
        state.loading = false;
        state.VehicleList = action.payload.data.vehicles;
        state.pagination.total = action.payload.data.pagination.total;
        state.pagination.pages = action.payload.data.pagination.pages;
        state.pagination.page = action.payload.data.pagination.page;
      })
      .addCase(getAllVehicles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // GET BY ID
      .addCase(getVehicleById.pending, (state) => { state.loading = true; })
      .addCase(getVehicleById.fulfilled, (state, action: PayloadAction<Vehicle>) => {
        state.loading = false;
        state.selectedVehicle = action.payload;
      })
      .addCase(getVehicleById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // UPDATE
      .addCase(updateVehicle.pending, (state) => { state.loading = true; })
      .addCase(updateVehicle.fulfilled, (state, action: PayloadAction<Vehicle>) => {
        state.loading = false;
        state.VehicleList = state.VehicleList.map((item) => (item.id === action.payload.id ? action.payload : item));
      })
      .addCase(updateVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // DELETE
      .addCase(deleteVehicle.pending, (state) => { state.loading = true; })
      .addCase(deleteVehicle.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.VehicleList = state.VehicleList.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default VehicleSlice.reducer;
