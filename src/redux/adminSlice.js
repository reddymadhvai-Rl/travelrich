import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../api.js";
import BASE_URL from "../config/config";
import { getStoredAdmin, getAdminToken, saveSession, clearSession } from "../auth.js";

const errMsg = (err, fallback) => { const m = err.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || fallback; };

/* POST /admin/login  ->  { message, token, admin } */
export const adminLogin = createAsyncThunk("admin/login", async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await axios.post(`${BASE_URL}/admin/login`, credentials);
    if (!data.token) return rejectWithValue(data.message || "Login failed");
    saveSession(data.token, data.admin);
    return { token: data.token, admin: data.admin, message: data.message };
  } catch (err) {
    return rejectWithValue(errMsg(err, "Login failed. Please try again."));
  }
});

/* Forgot-password flow: POST /admin/forgotPassword -> /admin/verifyOtp -> /admin/resetPassword */
export const sendOtp = createAsyncThunk("admin/sendOtp", async (email, { rejectWithValue }) => {
  try {
    const { data } = await axios.post(`${BASE_URL}/admin/forgotPassword`, { email });
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Failed to send OTP"));
  }
});

export const verifyOtp = createAsyncThunk("admin/verifyOtp", async ({ email, otp }, { rejectWithValue }) => {
  try {
    const { data } = await axios.post(`${BASE_URL}/admin/verifyOtp`, { email, otp });
    return data;
  } catch (err) {
    return rejectWithValue(errMsg(err, "Invalid OTP. Please try again"));
  }
});

export const resetPassword = createAsyncThunk(
  "admin/resetPassword",
  async ({ email, newPassword }, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(`${BASE_URL}/admin/resetPassword`, { email, newPassword });
      return data;
    } catch (err) {
      return rejectWithValue(errMsg(err, "Password reset failed"));
    }
  }
);

/* POST /admin/changePassword (needs the login token - `api` adds the Bearer header) */
export const changePassword = createAsyncThunk(
  "admin/changePassword",
  async ({ oldPassword, newPassword }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/admin/changePassword", { oldPassword, newPassword });
      return data;
    } catch (err) {
      return rejectWithValue(errMsg(err, "Could not change password"));
    }
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    loading: false,
    admin: getStoredAdmin(),
    token: getAdminToken(),
    error: null,
  },
  reducers: {
    logoutAdmin(state) {
      state.admin = null;
      state.token = null;
      state.error = null;
      clearSession();
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(adminLogin.fulfilled, (state, { payload }) => {
        state.admin = payload.admin;
        state.token = payload.token;
      })
      // shared loading / error handling for all four thunks
      .addMatcher((a) => a.type.startsWith("admin/") && a.type.endsWith("/pending"), (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher((a) => a.type.startsWith("admin/") && a.type.endsWith("/fulfilled"), (state) => {
        state.loading = false;
      })
      .addMatcher((a) => a.type.startsWith("admin/") && a.type.endsWith("/rejected"), (state, { payload }) => {
        state.loading = false;
        state.error = payload || "Something went wrong";
      });
  },
});

export const { logoutAdmin, clearError } = adminSlice.actions;
export default adminSlice.reducer;
