import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Brand } from '../brand/entities/brand.entity';
import { Category } from '../category/entities/category.entity';
import { Product } from '../product/entities/product.entity';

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
  const synchronize = configService.get<string>('DB_SYNC') !== 'false';

  return {
    type: 'postgres',
    url: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: true },
    entities: [Brand, Category, Product],
    autoLoadEntities: true,
    synchronize,
    retryAttempts: 3,
    retryDelay: 1000,
    extra: {
      max: 3,
    },
  };
}
