import 'pg';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BrandModule } from './brand/brand.module.js';
import { CategoryModule } from './category/category.module.js';
import { buildTypeOrmOptions } from './database/database.config.js';
import { DemoModule } from './demo/demo.module.js';
import { runPendingMigrationsWithLock } from './migrations/run-migrations.js';
import { ProductModule } from './product/product.module.js';
import { SeedModule } from './seed/seed.module.js';
import { StatsModule } from './stats/stats.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', 'backend/.env'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: buildTypeOrmOptions,
      dataSourceFactory: async (options) => {
        if (!options) {
          throw new Error('TypeORM options are required');
        }
        const shouldMigrate = options.migrationsRun !== false;
        const dataSource = new DataSource({ ...options, migrationsRun: false });
        await dataSource.initialize();
        if (shouldMigrate) {
          try {
            await runPendingMigrationsWithLock(dataSource);
          } catch (err) {
            await dataSource.destroy();
            throw err;
          }
        }
        return dataSource;
      },
    }),
    DemoModule,
    SeedModule,
    BrandModule,
    CategoryModule,
    ProductModule,
    StatsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
