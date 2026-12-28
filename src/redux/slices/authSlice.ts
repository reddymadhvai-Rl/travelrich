import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authApi } from "../api/authApi";
import { apiError } from "../api/masterApi";
import { getStoredAdmin, getAdminToken, saveSession, clearSession } from "../../utils/tokenStorage";

/* Auth slice (state.admin). API: redux/api/authApi.ts */

// MODEL
interface AdminState {
    loading: boolean;
    admin: any | null;       // the `user` object returned by login
    token: string | null;
    error: string | null;
}

const initialState: AdminState = {
    loading: false,
    admin: getStoredAdmin(),
    token: getAdminToken(),
    error: null,
};

type ThunkConfig = { rejectValue: string };

// THUNKS
/* POST /auth/login { mobile, password } */
export const adminLogin = createAsyncThunk<any, any, ThunkConfig>(
    "admin/login",
    async ({ mobile, password }, { rejectWithValue }) => {
        try {
            const data = await authApi.login({ mobile, password });
            if (!data.accessToken) return rejectWithValue(data.message || "Login failed");
            saveSession(data.accessToken, data.user, data.refreshToken);
            return { accessToken: data.accessToken, user: data.user, message: data.message };
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Login failed. Please try again."));
        }
    }
);

/* POST /auth/forgot-password { mobile } */
export const sendOtp = createAsyncThunk<any, any, ThunkConfig>(
    "admin/sendOtp",
    async (mobile, { rejectWithValue }) => {
        try {
            return await authApi.sendOtp({ mobile });
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to send OTP"));
        }
    }
);

/* POST /auth/verify-reset-otp { mobile, otp } */
export const verifyOtp = createAsyncThunk<any, any, ThunkConfig>(
    "admin/verifyOtp",
    async ({ mobile, otp }, { rejectWithValue }) => {
        try {
            return await authApi.verifyOtp({ mobile, otp });
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Invalid OTP. Please try again"));
        }
    }
);

/* POST /auth/reset-password { mobile, newPassword, confirmPassword } */
export const resetPassword = createAsyncThunk<any, any, ThunkConfig>(
    "admin/resetPassword",
    async ({ mobile, newPassword, confirmPassword }, { rejectWithValue }) => {
        try {
            return await authApi.resetPassword({ mobile, newPassword, confirmPassword });
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Password reset failed"));
        }
    }
);

/* POST /auth/change-password { oldPassword, newPassword, confirmPassword } */
export const changePassword = createAsyncThunk<any, any, ThunkConfig>(
    "admin/changePassword",
    async ({ oldPassword, newPassword, confirmPassword }, { rejectWithValue }) => {
        try {
            return await authApi.changePassword({ oldPassword, newPassword, confirmPassword });
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not change password"));
        }
    }
);

// SLICE
const AdminSlice = createSlice({
    name: "admin",
    initialState,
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

            // LOGIN
            .addCase(adminLogin.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(adminLogin.fulfilled, (state, action) => {
                state.loading = false;
                state.admin = action.payload.user;
                state.token = action.payload.accessToken;
            })
            .addCase(adminLogin.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Something went wrong";
            })
            // SEND OTP
            .addCase(sendOtp.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(sendOtp.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(sendOtp.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Something went wrong";
            })
            // VERIFY OTP
            .addCase(verifyOtp.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(verifyOtp.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(verifyOtp.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Something went wrong";
            })
            // RESET PASSWORD
            .addCase(resetPassword.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(resetPassword.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(resetPassword.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Something went wrong";
            })
            // CHANGE PASSWORD
            .addCase(changePassword.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(changePassword.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(changePassword.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Something went wrong";
            });
    },
});

export const { logoutAdmin, clearError } = AdminSlice.actions;
export default AdminSlice.reducer;
