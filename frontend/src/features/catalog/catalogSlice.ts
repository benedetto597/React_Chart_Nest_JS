import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createProductRequest,
  deleteProductRequest,
  fetchBrands,
  fetchCategories,
  fetchProducts,
  fetchStats,
} from './catalogApi';
import {
  Brand,
  CatalogStats,
  Category,
  CreateProductInput,
  Product,
} from './types';

export interface CatalogState {
  brands: Brand[];
  categories: Category[];
  products: Product[];
  stats: CatalogStats | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  submitting: boolean;
  submitError: string | null;
  deletingIds: number[];
  actionError: string | null;
}

export const initialState: CatalogState = {
  brands: [],
  categories: [],
  products: [],
  stats: null,
  status: 'idle',
  error: null,
  submitting: false,
  submitError: null,
  deletingIds: [],
  actionError: null,
};

export const loadDashboard = createAsyncThunk(
  'catalog/loadDashboard',
  async () => {
    const [brands, categories, products, stats] = await Promise.all([
      fetchBrands(),
      fetchCategories(),
      fetchProducts(),
      fetchStats(),
    ]);
    return { brands, categories, products, stats };
  }
);

export const addProduct = createAsyncThunk(
  'catalog/addProduct',
  async (payload: CreateProductInput) => {
    await createProductRequest(payload);
    const [products, stats] = await Promise.all([
      fetchProducts(),
      fetchStats(),
    ]);
    return { products, stats };
  }
);

export const removeProduct = createAsyncThunk(
  'catalog/removeProduct',
  async (id: number) => {
    await deleteProductRequest(id);
    const [products, stats] = await Promise.all([
      fetchProducts(),
      fetchStats(),
    ]);
    return { id, products, stats };
  }
);

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    clearSubmitError(state) {
      state.submitError = null;
    },
    clearActionError(state) {
      state.actionError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadDashboard.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadDashboard.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.brands = action.payload.brands;
        state.categories = action.payload.categories;
        state.products = action.payload.products;
        state.stats = action.payload.stats;
      })
      .addCase(loadDashboard.rejected, (state, action) => {
        state.status = 'failed';
        state.error =
          action.error.message || 'Unable to load catalog dashboard data.';
      })
      .addCase(addProduct.pending, (state) => {
        state.submitting = true;
        state.submitError = null;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.submitting = false;
        state.products = action.payload.products;
        state.stats = action.payload.stats;
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.submitting = false;
        state.submitError =
          action.error.message || 'Failed to add product. Please try again.';
      })
      .addCase(removeProduct.pending, (state, action) => {
        state.actionError = null;
        if (!state.deletingIds.includes(action.meta.arg)) {
          state.deletingIds.push(action.meta.arg);
        }
      })
      .addCase(removeProduct.fulfilled, (state, action) => {
        state.deletingIds = state.deletingIds.filter(
          (id) => id !== action.payload.id
        );
        state.products = action.payload.products;
        state.stats = action.payload.stats;
      })
      .addCase(removeProduct.rejected, (state, action) => {
        state.deletingIds = state.deletingIds.filter(
          (id) => id !== action.meta.arg
        );
        state.actionError =
          action.error.message || 'Failed to delete product.';
      });
  },
});

export const { clearSubmitError, clearActionError } = catalogSlice.actions;
export default catalogSlice.reducer;
