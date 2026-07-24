import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types/cms";

const TOKEN_KEY = "lumina_cms_token";

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  status: "idle" | "loading" | "authenticated" | "error";
  error: string | null;
  bootstrapped: boolean;
};

const initialState: AuthState = {
  user: null,
  token: null,
  status: "idle",
  error: null,
  bootstrapped: false,
};

export const login = createAsyncThunk(
  "auth/login",
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      return await apiFetch<{ token: string; user: AuthUser }>("/auth/login", {
        method: "POST",
        body: payload,
      });
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Login failed"
      );
    }
  }
);

export const fetchMe = createAsyncThunk(
  "auth/me",
  async (token: string, { rejectWithValue }) => {
    try {
      const user = await apiFetch<AuthUser>("/auth/me", { token });
      return { user, token };
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Session expired"
      );
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { getState }) => {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (token) {
      try {
        await apiFetch("/auth/logout", { method: "POST", token });
      } catch {
        // ignore network errors on logout
      }
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateToken(state, action: PayloadAction<string | null>) {
      state.token = action.payload;
      state.bootstrapped = true;
    },
    clearAuth(state) {
      state.user = null;
      state.token = null;
      state.status = "idle";
      state.error = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem(TOKEN_KEY);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
        if (typeof window !== "undefined") {
          localStorage.setItem(TOKEN_KEY, action.payload.token);
        }
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "error";
        state.error = (action.payload as string) ?? "Login failed";
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.status = "authenticated";
        state.bootstrapped = true;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.status = "idle";
        state.bootstrapped = true;
        if (typeof window !== "undefined") {
          localStorage.removeItem(TOKEN_KEY);
        }
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.status = "idle";
        state.error = null;
        if (typeof window !== "undefined") {
          localStorage.removeItem(TOKEN_KEY);
        }
      });
  },
});

export const { hydrateToken, clearAuth } = authSlice.actions;
export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const TOKEN_STORAGE_KEY = TOKEN_KEY;
export default authSlice.reducer;
