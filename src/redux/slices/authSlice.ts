import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authApi } from "../api/authApi";
import { getStoredAdmin, getAdminToken, saveSession, clearSession } from "../../utils/tokenStorage";

const errMsg = (err, fallback) => { const m = err.response?.data?.message; return Array.isArray(m) ? m.join(", ") : m || fallback; };

/* POST /auth/login  { mobile, password }
   -> { success, message, accessToken, refreshToken, user } */
export const adminLogin = createAsyncThunk<any, any, { rejectValue: any }>("admin/login", async ({ mobile, password }, { rejectWithValue }) => {
  try {
    const data = await authApi.login({ mobile, password });
    if (!data.accessToken) return rejectWithValue(data.message || "Login failed");
    saveSession(data.accessToken, data.user, data.refreshToken);
    return { accessToken: data.accessToken, user: data.user, message: data.message };
  } catch (err) {
    return rejectWithValue(errMsg(err, "Login failed. Please try again."));
  }
});

/* Forgot-password flow: POST /auth/forgot-password -> /auth/verify-reset-otp -> /auth/reset-password */

/* POST /auth/forgot-password  { mobile }  -> { success, message, otp } */
export const sendOtp = createAsyncThunk<any, any, { rejectValue: any }>("admin/sendOtp", async (mobile, { rejectWithValue }) => {
  try {
    return await authApi.sendOtp({ mobile });
  } catch (err) {
    return rejectWithValue(errMsg(err, "Failed to send OTP"));
  }
});

/* POST /auth/verify-reset-otp  { mobile, otp } */
export const verifyOtp = createAsyncThunk<any, any, { rejectValue: any }>("admin/verifyOtp", async ({ mobile, otp }, { rejectWithValue }) => {
  try {
    return await authApi.verifyOtp({ mobile, otp });
  } catch (err) {
    return rejectWithValue(errMsg(err, "Invalid OTP. Please try again"));
  }
});

/* POST /auth/reset-password  { mobile, newPassword, confirmPassword } */
export const resetPassword = createAsyncThunk<any, any, { rejectValue: any }>(
  "admin/resetPassword",
  async ({ mobile, newPassword, confirmPassword }, { rejectWithValue }) => {
    try {
      return await authApi.resetPassword({ mobile, newPassword, confirmPassword });
    } catch (err) {
      return rejectWithValue(errMsg(err, "Password reset failed"));
    }
  }
);

/* POST /auth/change-password  { oldPassword, newPassword, confirmPassword }  (Bearer accessToken added by `api`) */
export const changePassword = createAsyncThunk<any, any, { rejectValue: any }>(
  "admin/changePassword",
  async ({ oldPassword, newPassword, confirmPassword }, { rejectWithValue }) => {
    try {
      return await authApi.changePassword({ oldPassword, newPassword, confirmPassword });
    } catch (err) {
      return rejectWithValue(errMsg(err, "Could not change password"));
    }
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    loading: false,
    admin: getStoredAdmin(), /* the `user` object returned by login */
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
      .addCase(adminLogin.fulfilled, (state, { payload }: any) => {
        state.admin = payload.user;
        state.token = payload.accessToken;
      })
      // shared loading / error handling for all five thunks
      .addMatcher((a) => a.type.startsWith("admin/") && a.type.endsWith("/pending"), (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher((a) => a.type.startsWith("admin/") && a.type.endsWith("/fulfilled"), (state) => {
        state.loading = false;
      })
      .addMatcher((a) => a.type.startsWith("admin/") && a.type.endsWith("/rejected"), (state, { payload }: any) => {
        state.loading = false;
        state.error = payload || "Something went wrong";
      });
  },
});

export const { logoutAdmin, clearError } = adminSlice.actions;
export default adminSlice.reducer;
