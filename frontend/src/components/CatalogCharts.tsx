import React, { useEffect, useMemo, useState } from 'react';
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

interface ChartTheme {
  isDark: boolean;
  accent: string;
  ink: string;
  paper: string;
  surface: string;
  graphite: string;
  rule: string;
  font: string;
}

const LIGHT_CATEGORY_PALETTE = [
  '#257de0',
  '#f47230',
  '#00b894',
  '#f2a600',
  '#ee7fac',
  '#008a17',
  '#6a4ce2',
  '#ec4647',
];

const DARK_CATEGORY_PALETTE = [
  '#338ced',
  '#e76624',
  '#00a888',
  '#d28e05',
  '#e24d8b',
  '#0aac23',
  '#9887ef',
  '#eb6263',
];

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const wholeCurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function formatCurrency(value: number): string {
  return Number.isInteger(value)
    ? wholeCurrencyFormatter.format(value)
    : currencyFormatter.format(value);
}

function withAlpha(color: string, alpha: number): string {
  const trimmed = color.trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  const rgbMatch = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(trimmed);
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${alpha})`;
  }
  return trimmed;
}

function readChartTheme(isDark: boolean): ChartTheme {
  const fallback: ChartTheme = isDark
    ? {
        isDark: true,
        accent: '#4FC7D1',
        ink: '#E6EBF2',
        paper: '#121821',
        surface: '#19212D',
        graphite: '#95A0B3',
        rule: '#2A3443',
        font: '"Instrument Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
      }
    : {
        isDark: false,
        accent: '#0F7C86',
        ink: '#172131',
        paper: '#F4F6F9',
        surface: '#FFFFFF',
        graphite: '#556074',
        rule: '#D8DEE8',
        font: '"Instrument Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
      };

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return fallback;
  }

  const styles = window.getComputedStyle(document.documentElement);
  const getToken = (name: string, fb: string) =>
    styles.getPropertyValue(name).trim() || fb;

  return {
    isDark,
    accent: getToken('--accent', fallback.accent),
    ink: getToken('--ink', fallback.ink),
    paper: getToken('--paper', fallback.paper),
    surface: getToken('--surface', fallback.surface),
    graphite: getToken('--graphite', fallback.graphite),
    rule: getToken('--rule', fallback.rule),
    font: getToken('--font', fallback.font),
  };
}

export function CatalogCharts({ stats }: CatalogChartsProps) {
  const [theme, setTheme] = useState<ChartTheme>(() => {
    const isDark =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return readChartTheme(isDark);
  });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const syncTheme = (matches: boolean) => {
      setTheme(readChartTheme(matches));
    };

    syncTheme(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      syncTheme(event.matches);
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  useEffect(() => {
    ChartJS.defaults.font.family = theme.font;
  }, [theme.font]);

  const brandStats = stats?.productsByBrand ?? [];
  const rawCategoryStats = stats?.stockValueByCategory;

  const sortedCategoryStats = useMemo(
    () =>
      [...(rawCategoryStats ?? [])].sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    [rawCategoryStats]
  );

  const palette = theme.isDark
    ? DARK_CATEGORY_PALETTE
    : LIGHT_CATEGORY_PALETTE;

  const barData = {
    labels: brandStats.map((item) => item.name),
    datasets: [
      {
        label: 'Products',
        data: brandStats.map((item) => item.count),
        backgroundColor: theme.accent,
        hoverBackgroundColor: withAlpha(theme.accent, 0.85),
        borderRadius: 4,
        maxBarThickness: 36,
      },
    ],
  };

  const barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.ink,
        titleColor: theme.paper,
        bodyColor: theme.paper,
        titleFont: { family: theme.font, weight: 600 },
        bodyFont: { family: theme.font },
        displayColors: false,
        padding: 10,
        cornerRadius: 6,
        callbacks: {
          label: (ctx) => {
            const count = Number(ctx.parsed.y);
            return `${count} ${count === 1 ? 'product' : 'products'}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: theme.rule },
        ticks: {
          color: theme.graphite,
          font: { family: theme.font, size: 12 },
        },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        ticks: {
          precision: 0,
          color: theme.graphite,
          font: { family: theme.font, size: 12 },
        },
        grid: {
          color: theme.rule,
        },
      },
    },
  };

  const doughnutColors = sortedCategoryStats.map(
    (_, idx) => palette[idx % palette.length]
  );

  const doughnutData = {
    labels: sortedCategoryStats.map((item) => item.name),
    datasets: [
      {
        label: 'Stock value',
        data: sortedCategoryStats.map((item) => item.value),
        backgroundColor: doughnutColors,
        hoverBackgroundColor: doughnutColors.map((color) =>
          withAlpha(color, 0.85)
        ),
        borderColor: theme.surface,
        hoverBorderColor: theme.surface,
        borderWidth: 2,
      },
    ],
  };

  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: theme.ink,
          usePointStyle: true,
          pointStyle: 'rect',
          boxWidth: 10,
          boxHeight: 10,
          padding: 14,
          font: {
            family: theme.font,
            size: 12,
          },
          generateLabels: (chart) => {
            const labels = chart.data.labels ?? [];
            const dataset = chart.data.datasets[0];
            if (!dataset) {
              return [];
            }
            const backgrounds = Array.isArray(dataset.backgroundColor)
              ? dataset.backgroundColor
              : [];
            return labels.map((label, index) => {
              const entry = sortedCategoryStats[index];
              const text = entry
                ? `${entry.name}  ${formatCurrency(entry.value)}`
                : String(label);
              const fill = backgrounds[index];
              return {
                text,
                fillStyle: typeof fill === 'string' ? fill : theme.accent,
                strokeStyle: 'transparent',
                lineWidth: 0,
                fontColor: theme.ink,
                hidden: !chart.getDataVisibility(index),
                index,
                pointStyle: 'rect' as const,
              };
            });
          },
        },
      },
      tooltip: {
        backgroundColor: theme.ink,
        titleColor: theme.paper,
        bodyColor: theme.paper,
        titleFont: { family: theme.font, weight: 600 },
        bodyFont: { family: theme.font },
        padding: 10,
        cornerRadius: 6,
        callbacks: {
          label: (ctx) =>
            `${ctx.label}: ${formatCurrency(Number(ctx.parsed))}`,
        },
      },
    },
  };

  return (
    <section className="charts-grid" aria-label="Catalog charts">
      <article className="dk-panel">
        <div className="panel-header">
          <h2>Products by brand</h2>
          <p className="panel-caption">
            Number of catalog entries grouped by manufacturer.
          </p>
        </div>
        <div className="chart-container">
          {brandStats.length > 0 ? (
            <Bar data={barData} options={barOptions} />
          ) : (
            <p className="empty-state">No brand data available.</p>
          )}
        </div>
      </article>

      <article className="dk-panel">
        <div className="panel-header">
          <h2>Stock value by category</h2>
          <p className="panel-caption">
            Total inventory valuation (price multiplied by stock) per category.
          </p>
        </div>
        <div className="chart-container">
          {sortedCategoryStats.length > 0 ? (
            <Doughnut data={doughnutData} options={doughnutOptions} />
          ) : (
            <p className="empty-state">No category data available.</p>
          )}
        </div>
      </article>
    </section>
  );
}
