import React from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  ChartOptions,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { CatalogStats } from '../features/catalog/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

interface CatalogChartsProps {
  stats: CatalogStats | null;
}

const CHART_PALETTE = [
  '#2563eb',
  '#0d9488',
  '#d97706',
  '#7c3aed',
  '#dc2626',
  '#0284c7',
  '#4f46e5',
  '#059669',
];

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export function CatalogCharts({ stats }: CatalogChartsProps) {
  const brandStats = stats?.productsByBrand ?? [];
  const categoryStats = stats?.stockValueByCategory ?? [];

  const barData = {
    labels: brandStats.map((item) => item.name),
    datasets: [
      {
        label: 'Products',
        data: brandStats.map((item) => item.count),
        backgroundColor: '#2563eb',
        hoverBackgroundColor: '#1d4ed8',
        borderRadius: 6,
        maxBarThickness: 44,
      },
    ],
  };

  const barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.parsed.y} products`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#475569' },
      },
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
          color: '#475569',
        },
        grid: {
          color: '#e2e8f0',
        },
      },
    },
  };

  const doughnutData = {
    labels: categoryStats.map((item) => item.name),
    datasets: [
      {
        label: 'Stock value',
        data: categoryStats.map((item) => item.value),
        backgroundColor: categoryStats.map(
          (_, idx) => CHART_PALETTE[idx % CHART_PALETTE.length]
        ),
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#334155',
          boxWidth: 12,
          padding: 14,
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            `${ctx.label}: ${currencyFormatter.format(Number(ctx.parsed))}`,
        },
      },
    },
  };

  return (
    <section className="charts-grid" aria-label="Catalog charts">
      <article className="card chart-card">
        <div className="card-header">
          <h2 className="card-title">Products by brand</h2>
        </div>
        <div className="chart-container">
          {brandStats.length > 0 ? (
            <Bar data={barData} options={barOptions} />
          ) : (
            <p className="empty-state">No brand data available.</p>
          )}
        </div>
      </article>

      <article className="card chart-card">
        <div className="card-header">
          <h2 className="card-title">Stock value by category</h2>
        </div>
        <div className="chart-container">
          {categoryStats.length > 0 ? (
            <Doughnut data={doughnutData} options={doughnutOptions} />
          ) : (
            <p className="empty-state">No category data available.</p>
          )}
        </div>
      </article>
    </section>
  );
}
