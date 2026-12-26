// Fija el comportamiento HTTP de la API. Se escribió contra NestJS 8 + TypeORM 0.2
// y debe seguir pasando sin cambios después de actualizar.
import {
  bootApp,
  httpClient,
  resetSchema,
  sql,
  useTestDatabase,
} from './helpers';

useTestDatabase();

const MISSING = 999999;

describe('API del catálogo', () => {
  let app: any;
  let api: () => any;
  let brandId: number;
  let categoryId: number;

  const get = async (path: string) => (await api().get(path).expect(200)).body;
  const post = async (path: string, body: object, status = 201) =>
    (await api().post(path).send(body).expect(status)).body;
  const patch = async (path: string, body: object, status = 200) =>
    (await api().patch(path).send(body).expect(status)).body;
  const del = async (path: string, status = 200) =>
    (await api().delete(path).expect(status)).body;
  const product = (overrides: object = {}) => ({
    name: 'Visitor Speaker',
    price: 49.99,
    stock: 4,
    brandId,
    categoryId,
    ...overrides,
  });
  const count = async (table: string) =>
    (await sql(`SELECT count(*)::int AS n FROM ${table}`))[0].n;
  const age = (table: string, name: string) =>
    sql(
      `UPDATE ${table} SET "createdAt" = now() - interval '25 hours' WHERE name = '${name}'`,
    );

  beforeAll(async () => {
    await resetSchema();
    app = await bootApp();
    api = await httpClient(app);
  }, 60000);

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    process.env.DEMO_MODE = 'false';
    process.env.MAX_PRODUCTS = '100';
    process.env.DEMO_TTL_HOURS = '24';
    await sql('DELETE FROM product WHERE "isSeed" = false');
    await sql('DELETE FROM brand WHERE "isSeed" = false');
    await sql('DELETE FROM category WHERE "isSeed" = false');
    brandId = (await get('/api/brand'))[0].id;
    categoryId = (await get('/api/category'))[0].id;
  });

  it('responde en health, permite CORS y no expone otras rutas', async () => {
    const res = await api()
      .get('/api/health')
      .set('Origin', 'https://example.com')
      .expect(200);
    expect(res.body).toEqual({ status: 'ok' });
    expect(res.headers['access-control-allow-origin']).toBe('*');
    await api().get('/api/nope').expect(404);
    await api().get('/product').expect(404);
  });

  it('siembra 6 marcas, 5 categorías y 40 productos de solo lectura', async () => {
    const brands = await get('/api/brand');
    const categories = await get('/api/category');
    const products = await get('/api/product');
    expect(brands).toHaveLength(6);
    expect(categories).toHaveLength(5);
    expect(products).toHaveLength(40);
    expect(products.every((p: any) => p.isSeed && p.readOnly)).toBe(true);
    expect(Object.keys(brands[0]).sort()).toEqual(
      ['createdAt', 'id', 'isSeed', 'name', 'readOnly'],
    );
    expect(brands.map((b: any) => b.id)).toEqual(
      brands.map((b: any) => b.id).sort((a: number, b: number) => a - b),
    );
  });

  it('no vuelve a sembrar en un segundo arranque', async () => {
    // TypeORM 0.2 solo admite una conexión por proceso: se cierra y se rearranca.
    await app.close();
    app = await bootApp();
    api = await httpClient(app);
    expect(await count('product')).toBe(40);
  }, 60000);

  it('lista productos del más nuevo al más viejo con marca y categoría', async () => {
    const [first] = await get('/api/product');
    expect(Object.keys(first).sort()).toEqual(
      [
        'brand',
        'brandId',
        'category',
        'categoryId',
        'createdAt',
        'id',
        'isSeed',
        'name',
        'price',
        'readOnly',
        'stock',
      ],
    );
    expect(typeof first.price).toBe('number');
    expect(Object.keys(first.brand).sort()).toEqual(['id', 'name']);
    expect(Object.keys(first.category).sort()).toEqual(['id', 'name']);
    expect(await get(`/api/product/${first.id}`)).toEqual(first);
    const ids = (await get('/api/product')).map((p: any) => p.id);
    expect(ids).toEqual([...ids].sort((a, b) => b - a));
  });

  it.each(['brand', 'category', 'product'])(
    'responde 404 y valida el id en %s',
    async (kind) => {
      const label = kind[0].toUpperCase() + kind.slice(1);
      const missing = await api().get(`/api/${kind}/${MISSING}`).expect(404);
      expect(missing.body.message).toBe(`${label} #${MISSING} not found`);
      await api().get(`/api/${kind}/abc`).expect(400);
      await del(`/api/${kind}/${MISSING}`, 404);
    },
  );

  describe.each([
    ['brand', 'Brand', 'brandId'],
    ['category', 'Category', 'categoryId'],
  ])('%s', (kind, label, key) => {
    const path = `/api/${kind}`;

    it('crea, renombra y borra una fila de visitante', async () => {
      const created = await post(path, {
        name: '  Visitor Entry  ',
        isSeed: true,
        id: MISSING,
      });
      expect(created).toMatchObject({
        name: 'Visitor Entry',
        isSeed: false,
        readOnly: false,
      });
      expect(created.id).not.toBe(MISSING);
      const renamed = await patch(`${path}/${created.id}`, {
        name: ' Renamed Entry ',
      });
      expect(renamed.name).toBe('Renamed Entry');
      expect(await del(`${path}/${created.id}`)).toEqual({
        deleted: true,
        id: created.id,
      });
    });

    it.each([
      ['vacío', { name: '' }],
      ['solo espacios', { name: '   ' }],
      ['de 61 caracteres', { name: 'a'.repeat(61) }],
      ['numérico', { name: 5 }],
      ['ausente', {}],
    ])('rechaza un nombre %s', async (_case, body) => {
      const res = await post(path, body, 400);
      expect(Array.isArray(res.message)).toBe(true);
    });

    it('rechaza nombres repetidos', async () => {
      const [seed] = await get(path);
      const res = await post(path, { name: seed.name }, 409);
      expect(res.message).toBe(`${label} name already exists`);
      const created = await post(path, { name: 'Visitor Entry' });
      await patch(`${path}/${created.id}`, { name: seed.name }, 409);
      await patch(`${path}/${created.id}`, { name: null }, 400);
    });

    it('protege las filas sembradas', async () => {
      const [seed] = await get(path);
      await patch(`${path}/${seed.id}`, { name: 'Hacked' }, 403);
      await del(`${path}/${seed.id}`, 403);
    });

    it('no borra una fila con productos', async () => {
      const created = await post(path, { name: 'Visitor Entry' });
      await post('/api/product', product({ [key]: created.id }));
      const res = await del(`${path}/${created.id}`, 409);
      expect(res.message).toBe(
        `Cannot delete ${kind} while products reference it`,
      );
    });
  });

  describe('product', () => {
    it('crea, actualiza en parte y borra un producto', async () => {
      const created = await post(
        '/api/product',
        product({ name: '  Visitor Speaker  ', isSeed: true }),
      );
      expect(created).toMatchObject({
        name: 'Visitor Speaker',
        price: 49.99,
        stock: 4,
        brandId,
        categoryId,
        isSeed: false,
        readOnly: false,
      });
      expect(created.brand.id).toBe(brandId);

      const otherBrand = (await get('/api/brand'))[1];
      const updated = await patch(`/api/product/${created.id}`, {
        stock: 9,
        brandId: otherBrand.id,
      });
      expect(updated).toMatchObject({
        name: 'Visitor Speaker',
        price: 49.99,
        stock: 9,
        brand: { id: otherBrand.id, name: otherBrand.name },
      });

      expect(await del(`/api/product/${created.id}`)).toEqual({
        deleted: true,
        id: created.id,
      });
      await del(`/api/product/${created.id}`, 404);
    });

    it.each([
      ['precio negativo', { price: -1 }],
      ['precio con 3 decimales', { price: 1.234 }],
      ['precio enorme', { price: 100_000_000 }],
      ['precio como texto', { price: '10' }],
      ['stock decimal', { stock: 1.5 }],
      ['stock negativo', { stock: -1 }],
      ['stock enorme', { stock: 1_000_001 }],
      ['nombre en blanco', { name: '   ' }],
      ['nombre de 81 caracteres', { name: 'a'.repeat(81) }],
      ['brandId 0', { brandId: 0 }],
      ['sin nombre', { name: undefined }],
    ])('rechaza %s', async (_case, override) => {
      await post('/api/product', product(override), 400);
      expect(await count('product')).toBe(40);
    });

    it('rechaza referencias inexistentes', async () => {
      const brand = await post('/api/product', product({ brandId: MISSING }), 400);
      expect(brand.message).toBe(`Unknown brandId: ${MISSING}`);
      const category = await post(
        '/api/product',
        product({ categoryId: MISSING }),
        400,
      );
      expect(category.message).toBe(`Unknown categoryId: ${MISSING}`);
    });

    it.each([
      ['brandId null', { brandId: null }],
      ['categoryId null', { categoryId: null }],
      ['brandId inexistente', { brandId: MISSING }],
      ['name null', { name: null }],
      ['price null', { price: null }],
      ['stock null', { stock: null }],
    ])('rechaza actualizar con %s', async (_case, body) => {
      const created = await post('/api/product', product());
      await patch(`/api/product/${created.id}`, body, 400);
      expect(await get(`/api/product/${created.id}`)).toEqual(created);
    });

    it('protege los productos sembrados', async () => {
      const seed = (await get('/api/product'))[0];
      await patch(`/api/product/${seed.id}`, { stock: 1 }, 403);
      const res = await del(`/api/product/${seed.id}`, 403);
      expect(res.message).toBe('Seed products are read-only');
    });
  });

  it('calcula las estadísticas, incluidas las marcas sin productos', async () => {
    await post('/api/brand', { name: 'Empty Visitor Brand' });
    const stats = await get('/api/stats');
    const products = await get('/api/product');
    const units = products.reduce((n: number, p: any) => n + p.stock, 0);
    const value = products.reduce(
      (n: number, p: any) => n + p.price * p.stock,
      0,
    );
    expect(stats.totals.products).toBe(40);
    expect(stats.totals.units).toBe(units);
    expect(stats.totals.stockValue).toBeCloseTo(value, 2);
    expect(stats.productsByBrand).toHaveLength(7);
    expect(stats.productsByBrand[6]).toEqual({
      name: 'Empty Visitor Brand',
      count: 0,
    });
    expect(stats.stockValueByCategory).toHaveLength(5);
    const values = stats.stockValueByCategory.map((c: any) => c.value);
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });

  it('sin DEMO_MODE no borra filas antiguas', async () => {
    await post('/api/product', product());
    await age('product', 'Visitor Speaker');
    expect(await get('/api/product')).toHaveLength(41);
  });

  describe('modo demo', () => {
    beforeEach(() => {
      process.env.DEMO_MODE = 'true';
    });

    it('borra lo vencido y conserva lo sembrado y lo reciente', async () => {
      const oldBrand = await post('/api/brand', { name: 'Old Brand' });
      const usedBrand = await post('/api/brand', { name: 'Used Brand' });
      await post('/api/category', { name: 'Old Category' });
      await post('/api/product', product({ name: 'Old product' }));
      await post(
        '/api/product',
        product({ name: 'New product', brandId: usedBrand.id }),
      );
      await age('product', 'Old product');
      await age('brand', oldBrand.name);
      await age('brand', usedBrand.name);
      await age('category', 'Old Category');

      const names = (await get('/api/product')).map((p: any) => p.name);
      expect(names).toContain('New product');
      expect(names).not.toContain('Old product');
      expect(names).toHaveLength(41);
      const brands = (await get('/api/brand')).map((b: any) => b.name);
      expect(brands).toContain('Used Brand');
      expect(brands).not.toContain('Old Brand');
      expect(await get('/api/category')).toHaveLength(5);
    });

    it('al pasar MAX_PRODUCTS expulsa el producto de visitante más antiguo', async () => {
      process.env.MAX_PRODUCTS = '41';
      await post('/api/product', product({ name: 'First visitor' }));
      await post('/api/product', product({ name: 'Second visitor' }));
      const names = (await get('/api/product')).map((p: any) => p.name);
      expect(names).toHaveLength(41);
      expect(names).toContain('Second visitor');
      expect(names).not.toContain('First visitor');
    });

    it.each([
      ['brand', 'brands'],
      ['category', 'categories'],
    ])(
      'limita a 20 las filas de visitante en %s',
      async (kind, plural) => {
        for (let i = 0; i < 20; i++) {
          await post(`/api/${kind}`, { name: `Visitor ${i}` });
        }
        const res = await post(`/api/${kind}`, { name: 'One too many' }, 409);
        expect(res.message).toBe(
          `Demo limit reached: maximum 20 visitor ${plural} allowed`,
        );
      },
      30000,
    );
  });
});
