import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Brand } from '../brand/entities/brand.entity.js';
import { Category } from '../category/entities/category.entity.js';
import { migrations } from '../migrations/index.js';
import { Product } from '../product/entities/product.entity.js';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

export function isLocalDatabaseUrl(databaseUrl: string): boolean {
  const parsed = new URL(databaseUrl);
  return LOCAL_HOSTS.has(parsed.hostname.toLowerCase());
}

export function buildTypeOrmOptions(
  configService: ConfigService,
): TypeOrmModuleOptions {
  const databaseUrl = configService.get<string>('DATABASE_URL');
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  const isLocal = isLocalDatabaseUrl(databaseUrl);
  const synchronize = configService.get<string>('DB_SYNC') === 'true';
  const migrationsRun = configService.get<string>('DB_MIGRATE') !== 'false';

  return {
    type: 'postgres',
    url: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: true },
    entities: [Brand, Category, Product],
    migrations,
    migrationsRun,
    autoLoadEntities: true,
    synchronize,
    retryAttempts: 3,
    retryDelay: 1000,
    extra: {
      max: 3,
    },
  };
}
