import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { vi } from 'vitest';
import App from './App';
import { createAppStore } from './app/store';

vi.mock('react-chartjs-2', () => ({
  Bar: () => <div data-testid="bar-chart" />,
  Doughnut: () => <div data-testid="doughnut-chart" />,
}));

describe('App dashboard', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('renders public demo notice, KPIs, charts, and delete button only for visitor rows', async () => {
    const mockResponses: Record<string, unknown> = {
      '/api/brand': [
        {
          id: 1,
          name: 'Aether Audio',
          isSeed: true,
          readOnly: true,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      '/api/category': [
        {
          id: 1,
          name: 'Audio',
          isSeed: true,
          readOnly: true,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      '/api/product': [
        {
          id: 2,
          name: 'Visitor Speaker',
          price: 50,
          stock: 4,
          brandId: 1,
          categoryId: 1,
          brand: { id: 1, name: 'Aether Audio' },
          category: { id: 1, name: 'Audio' },
          isSeed: false,
          readOnly: false,
          createdAt: '2026-01-02T00:00:00.000Z',
        },
        {
          id: 1,
          name: 'Seed Headphones',
          price: 100,
          stock: 10,
          brandId: 1,
          categoryId: 1,
          brand: { id: 1, name: 'Aether Audio' },
          category: { id: 1, name: 'Audio' },
          isSeed: true,
          readOnly: true,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      '/api/stats': {
        productsByBrand: [{ name: 'Aether Audio', count: 2 }],
        stockValueByCategory: [{ name: 'Audio', value: 1200 }],
        totals: { products: 2, units: 14, stockValue: 1200 },
      },
    };

    globalThis.fetch = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      const body = mockResponses[url];
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => body,
      } as Response);
    }) as typeof fetch;

    const store = createAppStore();
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    expect(
      screen.getByText(
        /Public demo with synthetic data: visitor entries are shared and expire/i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /View source on GitHub/i })
    ).toHaveAttribute('href', 'https://github.com/benedetto597/React_Chart_Nest_JS');

    await waitFor(() => {
      expect(screen.getByTestId('kpi-products')).toHaveTextContent('2');
    });

    expect(screen.getByTestId('kpi-units')).toHaveTextContent('14');
    expect(screen.getByTestId('kpi-stock-value')).toHaveTextContent('$1,200');
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('doughnut-chart')).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole('button', { name: /^Delete$/i });
    expect(deleteButtons).toHaveLength(1);
    expect(screen.getByText('Seed')).toBeInTheDocument();
  });
});
