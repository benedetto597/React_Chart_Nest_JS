// Fija lo que hace la pantalla. Se escribió contra Create React App y debe seguir
// pasando sin cambios con Vite. No usa jest.mock: sustituye fetch.
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { Chart } from 'chart.js';
import App from './App';
import { createAppStore } from './app/store';

type Call = { method: string; url: string; body: any };
type Reply = { status?: number; data?: unknown };

let calls: Call[] = [];
let replies: Record<string, Reply[]> = {};

const stamp = '2026-01-01T00:00:00.000Z';
const brand = { id: 1, name: 'Aether Audio', isSeed: true, readOnly: true, createdAt: stamp };
const category = { id: 3, name: 'Audio', isSeed: true, readOnly: true, createdAt: stamp };
const product = (id: number, name: string, isSeed = false) => ({
  id,
  name,
  price: 49.5,
  stock: 1200,
  brandId: 1,
  categoryId: 3,
  brand: { id: 1, name: brand.name },
  category: { id: 3, name: category.name },
  isSeed,
  readOnly: isSeed,
  createdAt: stamp,
});
const stats = (products: number) => ({
  productsByBrand: [{ name: brand.name, count: products }],
  stockValueByCategory: [{ name: category.name, value: 1234.5 }],
  totals: { products, units: 2400, stockValue: 1234.5 },
});

const seed = product(1, 'Seed Headphones', true);
const visitor = product(2, 'Visitor Speaker');

function reply(route: string, ...queue: Reply[]) {
  replies[route] = queue;
}

function happyPath(products = [visitor, seed]) {
  reply('GET /api/brand', { data: [brand] });
  reply('GET /api/category', { data: [category] });
  reply('GET /api/product', { data: products });
  reply('GET /api/stats', { data: stats(products.length) });
}

const originalFetch = globalThis.fetch;
const originalGetContext = HTMLCanvasElement.prototype.getContext;
const originalUpdate = Chart.prototype.update;

beforeEach(() => {
  calls = [];
  replies = {};
  // jsdom no tiene canvas; Chart.js se queda sin contexto y no dibuja.
  HTMLCanvasElement.prototype.getContext = (() => null) as any;
  // Sin contexto, update() intentaría medir un contenedor que no existe.
  Chart.prototype.update = () => {};
  globalThis.fetch = (async (input: any, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    const url = String(input);
    calls.push({
      method,
      url,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    });
    const queue = replies[`${method} ${url}`];
    if (!queue) {
      throw new Error(`Unexpected request ${method} ${url}`);
    }
    const next = queue.length > 1 ? queue.shift()! : queue[0];
    const status = next.status ?? 200;
    return { ok: status < 400, status, json: async () => next.data };
  }) as any;
});

afterEach(() => {
  cleanup();
  globalThis.fetch = originalFetch;
  HTMLCanvasElement.prototype.getContext = originalGetContext;
  Chart.prototype.update = originalUpdate;
});

const open = () =>
  render(
    <Provider store={createAppStore()}>
      <App />
    </Provider>
  );

const field = (label: string) =>
  screen.getByLabelText(label) as HTMLInputElement;
const type = (label: string, value: string) =>
  fireEvent.change(field(label), { target: { value } });
const submit = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Add product' }));
const writes = () => calls.filter((c) => c.method !== 'GET');
const fill = () => {
  type('Product name', '  Brand new  ');
  type('Price (USD)', '19.99');
  type('Stock', '7');
};

test('muestra la cabecera y los estados de carga', async () => {
  happyPath();
  open();
  expect(screen.getByRole('status').textContent).toContain(
    'Loading catalog data'
  );
  await screen.findByText('Visitor Speaker');

  expect(document.querySelector('h1')!.textContent).toBe(
    'Product catalog dashboard'
  );
  expect(screen.getByText(/Public demo with synthetic data/)).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: 'View source on GitHub' })
      .getAttribute('href')
  ).toBe('https://github.com/benedetto597/React_Chart_Nest_JS');
  expect(
    screen
      .getByRole('link', { name: 'benedetto597/React_Chart_Nest_JS' })
      .getAttribute('href')
  ).toBe('https://github.com/benedetto597/React_Chart_Nest_JS');
});

test('muestra indicadores, gráficas y tabla', async () => {
  happyPath();
  open();
  await screen.findByText('Visitor Speaker');

  expect(screen.getByTestId('kpi-products').textContent).toBe('2');
  expect(screen.getByTestId('kpi-units').textContent).toBe('2,400');
  expect(screen.getByTestId('kpi-stock-value').textContent).toBe('$1,234.50');
  expect(screen.getByText('Products by brand')).toBeTruthy();
  expect(screen.getByText('Stock value by category')).toBeTruthy();
  expect(document.querySelectorAll('canvas')).toHaveLength(2);
  expect(screen.getByText('Products (2)')).toBeTruthy();
  expect(screen.getAllByText('$49.50')).toHaveLength(2);
  expect(screen.getAllByText('1,200')).toHaveLength(2);
  expect(screen.getByText('Seed')).toBeTruthy();
  expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(1);
});

test('avisa cuando no hay productos', async () => {
  happyPath([]);
  open();
  await screen.findByText(/No products in the catalog yet/);
});

test('ante un fallo de carga permite reintentar', async () => {
  happyPath();
  reply(
    'GET /api/stats',
    { status: 500, data: { message: 'Database asleep' } },
    { data: stats(2) }
  );
  open();
  await screen.findByText('Database asleep');

  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  await screen.findByText('Visitor Speaker');
  expect(screen.queryByText('Database asleep')).toBeNull();
});

test.each([
  [{ name: '   ', price: '1', stock: '1' }, 'Product name is required.'],
  [
    { name: 'Item', price: '1.234', stock: '1' },
    'Price must be a non-negative number with at most 2 decimal places.',
  ],
  [
    { name: 'Item', price: '100000000', stock: '1' },
    'Price must be between 0 and 99999999.99.',
  ],
  [
    { name: 'Item', price: '1', stock: '1.5' },
    'Stock must be a whole number (0 to 1,000,000).',
  ],
  [
    { name: 'Item', price: '1', stock: '1000001' },
    'Stock must be between 0 and 1,000,000.',
  ],
])('valida el formulario %j', async (values, message) => {
  happyPath();
  open();
  await screen.findByText('Visitor Speaker');

  type('Product name', values.name);
  type('Price (USD)', values.price);
  type('Stock', values.stock);
  submit();

  await screen.findByText(message);
  expect(writes()).toEqual([]);
});

test('añade un producto, recarga y limpia el formulario', async () => {
  happyPath();
  reply(
    'GET /api/product',
    { data: [visitor, seed] },
    { data: [product(3, 'Brand new'), visitor, seed] }
  );
  reply('GET /api/stats', { data: stats(2) }, { data: stats(3) });
  reply('POST /api/product', { status: 201, data: product(3, 'Brand new') });
  open();
  await screen.findByText('Visitor Speaker');

  fill();
  submit();

  await screen.findByText('Product added to catalog.');
  expect(writes()).toEqual([
    {
      method: 'POST',
      url: '/api/product',
      body: {
        name: 'Brand new',
        brandId: 1,
        categoryId: 3,
        price: 19.99,
        stock: 7,
      },
    },
  ]);
  expect(screen.getByText('Products (3)')).toBeTruthy();
  expect(screen.getByTestId('kpi-products').textContent).toBe('3');
  expect(field('Product name').value).toBe('');
  expect(field('Price (USD)').value).toBe('');
  expect(field('Stock').value).toBe('');
});

test('si el alta falla muestra el mensaje y conserva lo escrito', async () => {
  happyPath();
  reply('POST /api/product', {
    status: 400,
    data: { message: ['name is bad', 'price is bad'] },
  });
  open();
  await screen.findByText('Visitor Speaker');

  fill();
  submit();

  await screen.findByText('name is bad. price is bad');
  expect(field('Product name').value).toBe('  Brand new  ');
});

test('borra un producto de visitante', async () => {
  happyPath();
  reply('GET /api/product', { data: [visitor, seed] }, { data: [seed] });
  reply('GET /api/stats', { data: stats(2) }, { data: stats(1) });
  reply('DELETE /api/product/2', { data: { deleted: true, id: 2 } });
  open();
  await screen.findByText('Visitor Speaker');

  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

  await screen.findByText('Products (1)');
  expect(screen.queryByText('Visitor Speaker')).toBeNull();
  expect(writes()).toEqual([
    { method: 'DELETE', url: '/api/product/2', body: undefined },
  ]);
});

test('si el borrado falla muestra un aviso que se puede descartar', async () => {
  happyPath();
  reply('DELETE /api/product/2', { status: 500, data: {} });
  open();
  await screen.findByText('Visitor Speaker');

  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await screen.findByText('Request failed (500)');

  fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
  expect(screen.queryByText('Request failed (500)')).toBeNull();
  expect(screen.getByText('Visitor Speaker')).toBeTruthy();
});
