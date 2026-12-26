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

const STACK_CHIPS = [
  'React',
  'Redux Toolkit',
  'Chart.js',
  'NestJS',
  'PostgreSQL',
];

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
    <div className="app-shell">
      <header className="dk-plate">
        <div className="dk-wrap">
          <div className="dk-plate__top">
            <a
              className="dk-plate__owner"
              href="https://github.com/benedetto597"
            >
              Edgar Benedetto’s portfolio
            </a>
            <a
              className="dk-plate__source"
              href="https://github.com/benedetto597/React_Chart_Nest_JS"
            >
              View source on GitHub
            </a>
          </div>
          <div className="dk-plate__grid">
            <div>
              <h1 className="dk-plate__name">Product catalog dashboard</h1>
              <p className="dk-plate__summary">
                Inventory metrics and a catalog breakdown served by a NestJS API
                and charted with Chart.js in React + Redux Toolkit. Add a
                product and every chart updates.
              </p>
            </div>
            <dl className="dk-plate__specs">
              <dt>Stack</dt>
              <dd className="dk-chips">
                {STACK_CHIPS.map((tech) => (
                  <span key={tech} className="dk-chip">
                    {tech}
                  </span>
                ))}
              </dd>
              <dt>Data</dt>
              <dd>
                <DemoNotice />
              </dd>
              <dt>Source</dt>
              <dd><a href="https://github.com/benedetto597/React_Chart_Nest_JS">benedetto597/React_Chart_Nest_JS</a></dd>
            </dl>
          </div>
        </div>
      </header>

      <div className="dk-wrap dashboard-body">
        {isInitialLoading && (
          <section
            className="dk-panel state-panel"
            role="status"
            aria-live="polite"
          >
            <div className="spinner" aria-hidden="true" />
            <p className="state-title">Loading catalog data…</p>
            <p className="state-hint">
              Initial requests may take a few seconds while the serverless API
              wakes up.
            </p>
          </section>
        )}

        {status === 'failed' && error && (
          <section className="dk-panel state-panel" role="alert">
            <span className="dk-status dk-status--error">Request failed</span>
            <p className="state-error">{error}</p>
            <button
              type="button"
              className="dk-btn dk-btn--primary"
              onClick={handleRetry}
            >
              Retry
            </button>
          </section>
        )}

        {actionError && (
          <div
            className="feedback-banner feedback-banner--error action-banner"
            role="alert"
          >
            <span>{actionError}</span>
            <button
              type="button"
              className="dk-btn dk-btn--ghost action-banner__dismiss"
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

      <footer className="dk-footer">
        <div className="dk-wrap">
          Built by{' '}
          <a href="https://github.com/benedetto597">Edgar Benedetto</a>.
        </div>
      </footer>
    </div>
  );
}

export default App;
