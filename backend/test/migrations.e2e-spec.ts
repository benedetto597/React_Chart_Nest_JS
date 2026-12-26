// Criterio de aceptación: las migraciones funcionan sobre la base que ya existe
// (creada con `synchronize`) sin perder datos, y la sincronización queda apagada.
import { readFileSync } from 'fs';
import { join } from 'path';
import { bootApp, resetSchema, sql, useTestDatabase } from './helpers';

useTestDatabase();

const legacySchema = () =>
  readFileSync(
    join(process.cwd(), 'test', 'fixtures', 'legacy-schema.sql'),
    'utf8',
  );

const rows = async () => ({
  brand: await sql('SELECT * FROM brand ORDER BY id'),
  category: await sql('SELECT * FROM category ORDER BY id'),
  product: await sql('SELECT * FROM product ORDER BY id'),
});
const appliedMigrations = async () =>
  (await sql('SELECT count(*)::int AS n FROM migrations'))[0].n;

async function pendingSchemaChanges(app: any): Promise<string[]> {
  const { DataSource } = await import('typeorm');
  const dataSource: any = app.get(DataSource);
  const log = await dataSource.driver.createSchemaBuilder().log();
  return log.upQueries.map((q: any) => q.query);
}

describe('migraciones', () => {
  beforeEach(async () => {
    process.env.DB_SYNC = '';
    await resetSchema();
  });

  it('conserva las filas de la base existente y no deja cambios pendientes', async () => {
    await sql(legacySchema());
    await sql(`
      INSERT INTO brand (name, "isSeed", "createdAt") VALUES
        ('Existing seed brand', true, '2026-01-01T10:00:00Z'),
        ('Existing visitor brand', false, '2026-01-02T10:00:00Z');
      INSERT INTO category (name, "isSeed", "createdAt") VALUES
        ('Existing category', true, '2026-01-01T10:00:00Z');
      INSERT INTO product (name, price, stock, "brandId", "categoryId", "isSeed", "createdAt") VALUES
        ('Existing product', 12.34, 5, 1, 1, true, '2026-01-01T10:00:00Z'),
        ('Existing visitor product', 99.9, 0, 2, 1, false, '2026-01-02T10:00:00Z');
    `);
    const before = await rows();

    const app = await bootApp();
    expect(await rows()).toEqual(before);
    expect(await pendingSchemaChanges(app)).toEqual([]);
    const applied = await appliedMigrations();
    expect(applied).toBeGreaterThanOrEqual(1);
    await app.close();

    const again = await bootApp();
    expect(await rows()).toEqual(before);
    expect(await appliedMigrations()).toBe(applied);
    await again.close();
  }, 60000);

  it('crea el esquema en una base vacía con dos arranques simultáneos', async () => {
    const [first, second] = await Promise.all([bootApp(), bootApp()]);
    expect(await pendingSchemaChanges(first)).toEqual([]);
    expect(await appliedMigrations()).toBeGreaterThanOrEqual(1);
    const [{ n }] = await sql('SELECT count(*)::int AS n FROM product');
    expect(n).toBe(40);
    await first.close();
    await second.close();
  }, 60000);

  it('no sincroniza el esquema salvo que DB_SYNC=true', async () => {
    const first = await bootApp();
    await first.close();
    await sql('ALTER TABLE product ADD COLUMN extra text');

    const again = await bootApp();
    const columns = await sql(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'product' AND column_name = 'extra'`,
    );
    expect(columns).toHaveLength(1);
    await again.close();
  }, 60000);
});
