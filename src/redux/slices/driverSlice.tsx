import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { toast } from "../../components/Toast";
import { driverApi, ListParams } from "../api/driverApi";

/* Driver slice – same style as the State slice: one thunk per API call, toast on success / error,
   and extraReducers that keep the list in sync.

   Expected list response:  { data: { drivers: [...], pagination: { total, pages, page } } }
   (change the mapping in getAllDrivers.fulfilled if your backend returns something else) */

// MODEL
export interface Driver {
  id: number;
  name?: string;
  mobile?: string;
  status?: string | number;
  [key: string]: unknown;
}

interface Pagination {
  total: number;
  pages: number;
  page: number;
}

interface DriverState {
  loading: boolean;
  DriverList: Driver[];
  selectedDriver: Driver | null;
  error: string | null;
  pagination: Pagination;
}

const initialState: DriverState = {
  loading: false,
  DriverList: [],
  selectedDriver: null,
  error: null,
  pagination: { total: 0, pages: 1, page: 1 },
};

const msg = (error: any, fallback: string) => error.response?.data?.message || fallback;

// THUNKS
export const createDriver = createAsyncThunk<Driver, Record<string, unknown>>("driver/create", async (formData, { rejectWithValue }) => {
  try {
    const response = await driverApi.create(formData);
    toast.success(response.data.message);
    return response.data.data;
  } catch (error: any) {
    toast.error(msg(error, "Something went wrong"));
    return rejectWithValue(error.response?.data?.message);
  }
});

/* params: { page, status, search } */
export const getAllDrivers = createAsyncThunk<any, ListParams | void>(
  "driver/getAll",
  async (params = { page: 1, status: 1, search: "" }, { rejectWithValue }) => {
    try {
      const response = await driverApi.list(params as ListParams);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const getDriverById = createAsyncThunk<Driver, number>("driver/getById", async (id, { rejectWithValue }) => {
  try {
    const response = await driverApi.getById(id);
    return response.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message);
  }
});

/* arg: { id, updateData } */
export const updateDriver = createAsyncThunk<Driver, { id: number; updateData: Record<string, unknown> }>("driver/update", async ({ id, updateData }, { rejectWithValue }) => {
  try {
    const response = await driverApi.update(id, updateData);
    toast.success(response.data.message);
    return response.data.data;
  } catch (error: any) {
    toast.error(msg(error, "Failed to update Driver"));
    return rejectWithValue(error.response?.data?.message);
  }
});

export const deleteDriver = createAsyncThunk<number, number>("driver/delete", async (id, { rejectWithValue }) => {
  try {
    const response = await driverApi.remove(id);
    toast.success(response.data.message);
    return id;
  } catch (error: any) {
    toast.error(msg(error, "Failed to delete Driver"));
    return rejectWithValue(error.response?.data?.message);
  }
});

// SLICE
const DriverSlice = createSlice({
  name: "driver",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // CREATE
      .addCase(createDriver.pending, (state) => { state.loading = true; })
      .addCase(createDriver.fulfilled, (state, action: PayloadAction<Driver>) => {
        state.loading = false;
        state.DriverList.unshift(action.payload);
      })
      .addCase(createDriver.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // GET ALL
      .addCase(getAllDrivers.pending, (state) => { state.loading = true; })
      .addCase(getAllDrivers.fulfilled, (state, action) => {
        state.loading = false;
        state.DriverList = action.payload.data.drivers;
        state.pagination.total = action.payload.data.pagination.total;
        state.pagination.pages = action.payload.data.pagination.pages;
        state.pagination.page = action.payload.data.pagination.page;
      })
      .addCase(getAllDrivers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // GET BY ID
      .addCase(getDriverById.pending, (state) => { state.loading = true; })
      .addCase(getDriverById.fulfilled, (state, action: PayloadAction<Driver>) => {
        state.loading = false;
        state.selectedDriver = action.payload;
      })
      .addCase(getDriverById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // UPDATE
      .addCase(updateDriver.pending, (state) => { state.loading = true; })
      .addCase(updateDriver.fulfilled, (state, action: PayloadAction<Driver>) => {
        state.loading = false;
        state.DriverList = state.DriverList.map((item) => (item.id === action.payload.id ? action.payload : item));
      })
      .addCase(updateDriver.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // DELETE
      .addCase(deleteDriver.pending, (state) => { state.loading = true; })
      .addCase(deleteDriver.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.DriverList = state.DriverList.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteDriver.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default DriverSlice.reducer;
