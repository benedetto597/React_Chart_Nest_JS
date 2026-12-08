import { ConfigService } from '@nestjs/config';
import { Brand } from '../brand/entities/brand.entity';
import { Category } from '../category/entities/category.entity';
import { Product } from '../product/entities/product.entity';
import { buildTypeOrmOptions, isLocalDatabaseUrl } from './database.config';

describe('database.config', () => {
  const makeConfig = (values: Record<string, string | undefined>) =>
    ({
      get: (key: string) => values[key],
    } as unknown as ConfigService);

  it('detects local vs remote hosts', () => {
    expect(isLocalDatabaseUrl('postgresql://u:p@localhost:5432/db')).toBe(true);
    expect(isLocalDatabaseUrl('postgresql://u:p@127.0.0.1:5432/db')).toBe(
      true,
    );
    expect(
      isLocalDatabaseUrl('postgresql://u:p@ep-example.us-east-2.aws.neon.tech/db'),
    ).toBe(false);
  });

  it('throws when DATABASE_URL is missing', () => {
    expect(() => buildTypeOrmOptions(makeConfig({}))).toThrow(
      'DATABASE_URL environment variable is required',
    );
  });

  it('configures remote Postgres with strict SSL and pool max 3', () => {
    const opts = buildTypeOrmOptions(
      makeConfig({
        DATABASE_URL:
          'postgresql://user:pass@ep-demo.aws.neon.tech/catalog?sslmode=require',
      }),
    ) as any;

    expect(opts.type).toBe('postgres');
    expect(opts.ssl).toEqual({ rejectUnauthorized: true });
    expect(opts.synchronize).toBe(true);
    expect(opts.extra).toEqual({ max: 3 });
    expect(opts.entities).toEqual([Brand, Category, Product]);
  });

  it('disables SSL on localhost and respects DB_SYNC=false', () => {
    const opts = buildTypeOrmOptions(
      makeConfig({
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/catalog',
        DB_SYNC: 'false',
      }),
    ) as any;

    expect(opts.ssl).toBe(false);
    expect(opts.synchronize).toBe(false);
  });
});
