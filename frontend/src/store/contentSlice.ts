import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { apiFetch } from "@/lib/api";
import type { NavItem, Page, SiteSettings, DashboardStats } from "@/types/cms";

type ContentState = {
  nav: NavItem[];
  settings: SiteSettings;
  pages: Page[];
  currentPage: Page | null;
  dashboard: DashboardStats | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const initialState: ContentState = {
  nav: [],
  settings: {},
  pages: [],
  currentPage: null,
  dashboard: null,
  status: "idle",
  error: null,
};

export const loadPublicShell = createAsyncThunk(
  "content/loadPublicShell",
  async () => {
    const [nav, settings] = await Promise.all([
      apiFetch<NavItem[]>("/content/nav"),
      apiFetch<SiteSettings>("/settings/public"),
    ]);
    return { nav, settings };
  }
);

export const loadPageBySlug = createAsyncThunk(
  "content/loadPageBySlug",
  async (slug: string) => apiFetch<Page>(`/content/pages/${slug}`)
);

export const loadAdminPages = createAsyncThunk(
  "content/loadAdminPages",
  async (token: string) =>
    apiFetch<Page[]>("/content/admin/pages", { token })
);

export const loadDashboard = createAsyncThunk(
  "content/loadDashboard",
  async (token: string) =>
    apiFetch<DashboardStats>("/content/admin/dashboard", { token })
);

export const loadAdminPage = createAsyncThunk(
  "content/loadAdminPage",
  async ({ id, token }: { id: string; token: string }) =>
    apiFetch<Page>(`/content/admin/pages/id/${id}`, { token })
);

const contentSlice = createSlice({
  name: "content",
  initialState,
  reducers: {
    clearCurrentPage(state) {
      state.currentPage = null;
    },
    setCurrentPage(state, action) {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPublicShell.fulfilled, (state, action) => {
        state.nav = action.payload.nav;
        state.settings = action.payload.settings;
      })
      .addCase(loadPageBySlug.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadPageBySlug.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentPage = action.payload;
      })
      .addCase(loadPageBySlug.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to load page";
        state.currentPage = null;
      })
      .addCase(loadAdminPages.fulfilled, (state, action) => {
        state.pages = action.payload;
      })
      .addCase(loadDashboard.fulfilled, (state, action) => {
        state.dashboard = action.payload;
      })
      .addCase(loadAdminPage.fulfilled, (state, action) => {
        state.currentPage = action.payload;
      });
  },
});

export const { clearCurrentPage, setCurrentPage } = contentSlice.actions;
export const selectContent = (state: { content: ContentState }) => state.content;
export default contentSlice.reducer;
