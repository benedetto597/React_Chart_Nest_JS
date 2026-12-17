import React from 'react';
import { CatalogStats } from '../features/catalog/types';

interface KpiCardsProps {
  stats: CatalogStats | null;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat('en-US');

export function KpiCards({ stats }: KpiCardsProps) {
  const totals = stats?.totals ?? { products: 0, units: 0, stockValue: 0 };

  return (
    <section className="dk-panel kpi-panel" aria-label="Key catalog metrics">
      <div className="kpi-item">
        <span className="kpi-label">Products</span>
        <strong className="kpi-value dk-num" data-testid="kpi-products">
          {integerFormatter.format(totals.products)}
        </strong>
        <span className="kpi-sub">Active catalog SKUs</span>
      </div>

      <div className="kpi-item">
        <span className="kpi-label">Units in stock</span>
        <strong className="kpi-value dk-num" data-testid="kpi-units">
          {integerFormatter.format(totals.units)}
        </strong>
        <span className="kpi-sub">Total inventory count</span>
      </div>

      <div className="kpi-item">
        <span className="kpi-label">Stock value</span>
        <strong className="kpi-value dk-num" data-testid="kpi-stock-value">
          {currencyFormatter.format(totals.stockValue)}
        </strong>
        <span className="kpi-sub">Price multiplied by stock</span>
      </div>
    </section>
  );
}
