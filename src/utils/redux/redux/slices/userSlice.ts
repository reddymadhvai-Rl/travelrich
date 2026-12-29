import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { usersApi } from "../api/usersApi";
import { apiError } from "../api/masterApi";

/* Users slice (state.users). API: redux/api/usersApi.ts */

// MODEL
export interface User {
    id: number | string;
    name: string;
    mobile: string;
}

interface UserState {
    items: User[];
    selected: User | null;
    loaded: boolean;       // list has been loaded at least once
    fetching: boolean;     // list is loading
    saving: boolean;       // add / update in progress
    busyId: number | string | null;  // row being deleted / updated
    error: string;
}

const initialState: UserState = {
    items: [],
    selected: null,
    loaded: false,
    fetching: false,
    saving: false,
    busyId: null,
    error: "",
};

type ThunkConfig = { rejectValue: string };

// THUNKS
export const getAllUsers = createAsyncThunk<User[], void, ThunkConfig>(
    "users/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await usersApi.list();
        } catch (error: any) {
            return rejectWithValue(apiError(error, "Failed to load users"));
        }
    }
);

// SLICE
const UserSlice = createSlice({
    name: "users",
    initialState,
    reducers: {
        clearSelectedUser(state) {
            state.selected = null;
        },
        clearUserError(state) {
            state.error = "";
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllUsers.pending, (state) => {
                state.fetching = true;
                state.error = "";
            })
            .addCase(getAllUsers.fulfilled, (state, action: PayloadAction<User[]>) => {
                state.fetching = false;
                state.loaded = true;
                state.items = action.payload;
            })
            .addCase(getAllUsers.rejected, (state, action) => {
                state.fetching = false;
                state.error = action.payload || action.error.message || "Failed to load users";
            });
    },
});

export const { clearSelectedUser, clearUserError } = UserSlice.actions;
export default UserSlice.reducer;
