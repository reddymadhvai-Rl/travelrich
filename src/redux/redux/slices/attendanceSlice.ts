import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { attendanceApi } from "../api/attendanceApi";
import { apiError } from "../api/masterApi";

/* Attendance slice (state.attendance). API: redux/api/attendanceApi.ts */

// MODEL
interface AttendanceState {
    items: any[];                 // one day (daily)
    summary: { total: number; present: number; onLeave: number; absent: number };
    monthly: any[];               // one row per employee (monthly-summary)
    selected: any | null;         // one employee's month (employee-monthly)
    loaded: boolean;              // daily list has been loaded at least once
    fetching: boolean;
    monthlyFetching: boolean;
    selectedFetching: boolean;
    requestId: string | null;     // latest calls, so a slow old reply is ignored
    monthlyRequestId: string | null;
    selectedRequestId: string | null;
    error: string;
}

const emptySummary = { total: 0, present: 0, onLeave: 0, absent: 0 };

const initialState: AttendanceState = {
    items: [],
    summary: emptySummary,
    monthly: [],
    selected: null,
    loaded: false,
    fetching: false,
    monthlyFetching: false,
    selectedFetching: false,
    requestId: null,
    monthlyRequestId: null,
    selectedRequestId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

// THUNKS
export const getDailyAttendance = createAsyncThunk<any, string, ThunkConfig>(
    "attendance/getDaily",
    async (date, { rejectWithValue }) => {
        try {
            return await attendanceApi.daily(date);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load attendance"));
        }
    }
);

export const getMonthlyAttendance = createAsyncThunk<any[], { month: number; year: number; roleId: number }, ThunkConfig>(
    "attendance/getMonthly",
    async ({ month, year, roleId }, { rejectWithValue }) => {
        try {
            return await attendanceApi.monthlySummary(month, year, roleId);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load monthly attendance"));
        }
    }
);

export const getEmployeeAttendance = createAsyncThunk<any, { authId: number | string; month: number; year: number }, ThunkConfig>(
    "attendance/getEmployeeMonthly",
    async ({ authId, month, year }, { rejectWithValue }) => {
        try {
            return await attendanceApi.employeeMonthly(authId, month, year);
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Could not load employee attendance"));
        }
    }
);

// SLICE
const AttendanceSlice = createSlice({
    name: "attendance",
    initialState,
    reducers: {
        clearSelectedAttendance(state) {
            state.selected = null;
            state.selectedRequestId = null;
            state.selectedFetching = false;
        },
        clearAttendanceError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // DAILY
            .addCase(getDailyAttendance.pending, (state, { meta }) => {
                state.fetching = true;
                state.requestId = meta.requestId;
                state.error = "";
            })
            .addCase(getDailyAttendance.fulfilled, (state, action) => {
                if (state.requestId !== action.meta.requestId) return; // a slow old reply
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload.rows;
                state.summary = action.payload.summary;
            })
            .addCase(getDailyAttendance.rejected, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                state.fetching = false;
                state.loaded = true;
                state.items = [];
                state.summary = emptySummary;
                state.error = action.payload || "Something went wrong";
            })

            // MONTHLY SUMMARY
            .addCase(getMonthlyAttendance.pending, (state, { meta }) => {
                state.monthlyFetching = true;
                state.monthlyRequestId = meta.requestId;
                state.error = "";
            })
            .addCase(getMonthlyAttendance.fulfilled, (state, action) => {
                if (state.monthlyRequestId !== action.meta.requestId) return; // a slow old reply
                state.monthlyFetching = false;
                state.monthly = action.payload;
            })
            .addCase(getMonthlyAttendance.rejected, (state, action) => {
                if (state.monthlyRequestId !== action.meta.requestId) return;
                state.monthlyFetching = false;
                state.monthly = [];
                state.error = action.payload || "Something went wrong";
            })

            // EMPLOYEE MONTH
            .addCase(getEmployeeAttendance.pending, (state, { meta }) => {
                state.selectedFetching = true;
                state.selectedRequestId = meta.requestId;
                state.error = "";
            })
            .addCase(getEmployeeAttendance.fulfilled, (state, action) => {
                if (state.selectedRequestId !== action.meta.requestId) return; // a slow old reply
                state.selectedFetching = false;
                state.selected = action.payload;
            })
            .addCase(getEmployeeAttendance.rejected, (state, action) => {
                if (state.selectedRequestId !== action.meta.requestId) return;
                state.selectedFetching = false;
                state.error = action.payload || "Something went wrong";
            });
    },
});

export const { clearSelectedAttendance, clearAttendanceError } = AttendanceSlice.actions;
export default AttendanceSlice.reducer;
