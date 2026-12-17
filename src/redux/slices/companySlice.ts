import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { toast } from "../../components/Toast";
import { companyApi, ListParams } from "../api/companyApi";

/* Company slice – same style as the State slice: one thunk per API call, toast on success / error,
   and extraReducers that keep the list in sync.

   Expected list response:  { data: { companies: [...], pagination: { total, pages, page } } }
   (change the mapping in getAllCompanies.fulfilled if your backend returns something else) */

// MODEL
export interface Company {
  id: number;
  name?: string;
  contactNumber?: string;
  status?: string | number;
  [key: string]: unknown;
}

interface Pagination {
  total: number;
  pages: number;
  page: number;
}

interface CompanyState {
  loading: boolean;
  CompanyList: Company[];
  selectedCompany: Company | null;
  error: string | null;
  pagination: Pagination;
}

const initialState: CompanyState = {
  loading: false,
  CompanyList: [],
  selectedCompany: null,
  error: null,
  pagination: { total: 0, pages: 1, page: 1 },
};

const msg = (error: any, fallback: string) => error.response?.data?.message || fallback;

// THUNKS
export const createCompany = createAsyncThunk<Company, Record<string, unknown>>("company/create", async (formData, { rejectWithValue }) => {
  try {
    const response = await companyApi.create(formData);
    toast.success(response.data.message);
    return response.data.data;
  } catch (error: any) {
    toast.error(msg(error, "Something went wrong"));
    return rejectWithValue(error.response?.data?.message);
  }
});

/* params: { page, status, search } */
export const getAllCompanies = createAsyncThunk<any, ListParams | void>(
  "company/getAll",
  async (params = { page: 1, status: 1, search: "" }, { rejectWithValue }) => {
    try {
      const response = await companyApi.list(params as ListParams);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const getCompanyById = createAsyncThunk<Company, number>("company/getById", async (id, { rejectWithValue }) => {
  try {
    const response = await companyApi.getById(id);
    return response.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message);
  }
});

/* arg: { id, updateData } */
export const updateCompany = createAsyncThunk<Company, { id: number; updateData: Record<string, unknown> }>("company/update", async ({ id, updateData }, { rejectWithValue }) => {
  try {
    const response = await companyApi.update(id, updateData);
    toast.success(response.data.message);
    return response.data.data;
  } catch (error: any) {
    toast.error(msg(error, "Failed to update Company"));
    return rejectWithValue(error.response?.data?.message);
  }
});

export const deleteCompany = createAsyncThunk<number, number>("company/delete", async (id, { rejectWithValue }) => {
  try {
    const response = await companyApi.remove(id);
    toast.success(response.data.message);
    return id;
  } catch (error: any) {
    toast.error(msg(error, "Failed to delete Company"));
    return rejectWithValue(error.response?.data?.message);
  }
});

// SLICE
const CompanySlice = createSlice({
  name: "company",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // CREATE
      .addCase(createCompany.pending, (state) => { state.loading = true; })
      .addCase(createCompany.fulfilled, (state, action: PayloadAction<Company>) => {
        state.loading = false;
        state.CompanyList.unshift(action.payload);
      })
      .addCase(createCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // GET ALL
      .addCase(getAllCompanies.pending, (state) => { state.loading = true; })
      .addCase(getAllCompanies.fulfilled, (state, action) => {
        state.loading = false;
        state.CompanyList = action.payload.data.companies;
        state.pagination.total = action.payload.data.pagination.total;
        state.pagination.pages = action.payload.data.pagination.pages;
        state.pagination.page = action.payload.data.pagination.page;
      })
      .addCase(getAllCompanies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // GET BY ID
      .addCase(getCompanyById.pending, (state) => { state.loading = true; })
      .addCase(getCompanyById.fulfilled, (state, action: PayloadAction<Company>) => {
        state.loading = false;
        state.selectedCompany = action.payload;
      })
      .addCase(getCompanyById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // UPDATE
      .addCase(updateCompany.pending, (state) => { state.loading = true; })
      .addCase(updateCompany.fulfilled, (state, action: PayloadAction<Company>) => {
        state.loading = false;
        state.CompanyList = state.CompanyList.map((item) => (item.id === action.payload.id ? action.payload : item));
      })
      .addCase(updateCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // DELETE
      .addCase(deleteCompany.pending, (state) => { state.loading = true; })
      .addCase(deleteCompany.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.CompanyList = state.CompanyList.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default CompanySlice.reducer;
