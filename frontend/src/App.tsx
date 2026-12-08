import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { AddProductForm } from './components/AddProductForm';
import { CatalogCharts } from './components/CatalogCharts';
import { DemoNotice } from './components/DemoNotice';
import { KpiCards } from './components/KpiCards';
import { ProductTable } from './components/ProductTable';
import {
  addProduct,
  clearActionError,
  clearSubmitError,
  loadDashboard,
  removeProduct,
} from './features/catalog/catalogSlice';
import { CreateProductInput } from './features/catalog/types';
import './App.css';

function App() {
  const dispatch = useAppDispatch();
  const {
    brands,
    categories,
    products,
    stats,
    status,
    error,
    submitting,
    submitError,
    deletingIds,
    actionError,
  } = useAppSelector((state) => state.catalog);

  useEffect(() => {
    dispatch(loadDashboard());
  }, [dispatch]);

  const handleAddProduct = async (
    payload: CreateProductInput
  ): Promise<boolean> => {
    const result = await dispatch(addProduct(payload));
    return addProduct.fulfilled.match(result);
  };

  const handleDeleteProduct = (id: number) => {
    dispatch(removeProduct(id));
  };

  const handleRetry = () => {
    dispatch(loadDashboard());
  };

  const isInitialLoading = status === 'idle' || (status === 'loading' && !stats);

  return (
    <div className="dashboard-shell">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Product Catalog Dashboard</h1>
          <p className="dashboard-subtitle">
            Inventory metrics and catalog breakdown powered by React, Redux
            Toolkit, Chart.js, and NestJS.
          </p>
        </div>
      </header>

      <DemoNotice />

      {isInitialLoading && (
        <section className="card loading-card" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p className="loading-title">Loading catalog data…</p>
          <p className="loading-hint">
            Initial requests may take a few seconds while the serverless API
            wakes up.
          </p>
        </section>
      )}

      {status === 'failed' && error && (
        <section className="card error-card" role="alert">
          <p className="error-message">{error}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={handleRetry}
          >
            Retry
          </button>
        </section>
      )}

      {actionError && (
        <div className="alert alert-error action-banner" role="alert">
          <span>{actionError}</span>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => dispatch(clearActionError())}
          >
            Dismiss
          </button>
        </div>
      )}

      {stats && (
        <main className="dashboard-main">
          <KpiCards stats={stats} />
          <CatalogCharts stats={stats} />
          <AddProductForm
            brands={brands}
            categories={categories}
            submitting={submitting}
            submitError={submitError}
            onSubmit={handleAddProduct}
            onClearError={() => dispatch(clearSubmitError())}
          />
          <ProductTable
            products={products}
            deletingIds={deletingIds}
            onDelete={handleDeleteProduct}
          />
        </main>
      )}
    </div>
  );
}

export default App;
