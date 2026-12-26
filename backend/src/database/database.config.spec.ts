import { ConfigService } from '@nestjs/config';
import { Brand } from '../brand/entities/brand.entity.js';
import { Category } from '../category/entities/category.entity.js';
import { migrations } from '../migrations/index.js';
import { Product } from '../product/entities/product.entity.js';
import { buildTypeOrmOptions, isLocalDatabaseUrl } from './database.config.js';

describe('database.config', () => {
  const makeConfig = (values: Record<string, string | undefined>) =>
    ({
      get: (key: string) => values[key],
    }) as unknown as ConfigService;

  it('detects local vs remote hosts', () => {
    expect(isLocalDatabaseUrl('postgresql://u:p@localhost:5432/db')).toBe(true);
    expect(isLocalDatabaseUrl('postgresql://u:p@127.0.0.1:5432/db')).toBe(
      true,
    );
    expect(
      isLocalDatabaseUrl(
        'postgresql://u:p@ep-example.us-east-2.aws.neon.tech/db',
      ),
    ).toBe(false);
  });

  it('throws when DATABASE_URL is missing', () => {
    expect(() => buildTypeOrmOptions(makeConfig({}))).toThrow(
      'DATABASE_URL environment variable is required',
    );
  });

  it('configures remote Postgres with strict SSL, pool max 3, migrations on, and synchronize off by default', () => {
    const opts = buildTypeOrmOptions(
      makeConfig({
        DATABASE_URL:
          'postgresql://user:pass@ep-demo.aws.neon.tech/catalog?sslmode=require',
      }),
    ) as any;

    expect(opts.type).toBe('postgres');
    expect(opts.ssl).toEqual({ rejectUnauthorized: true });
    expect(opts.synchronize).toBe(false);
    expect(opts.migrationsRun).toBe(true);
    expect(opts.migrations).toEqual(migrations);
    expect(opts.extra).toEqual({ max: 3 });
    expect(opts.entities).toEqual([Brand, Category, Product]);
  });

  it('disables SSL on localhost and respects DB_SYNC=true and DB_MIGRATE=false', () => {
    const opts = buildTypeOrmOptions(
      makeConfig({
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/catalog',
        DB_SYNC: 'true',
        DB_MIGRATE: 'false',
      }),
    ) as any;

    expect(opts.ssl).toBe(false);
    expect(opts.synchronize).toBe(true);
    expect(opts.migrationsRun).toBe(false);
  });
});
