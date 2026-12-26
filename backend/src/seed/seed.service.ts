import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Brand } from '../brand/entities/brand.entity.js';
import { Category } from '../category/entities/category.entity.js';
import { Product } from '../product/entities/product.entity.js';
import { SEED_BRANDS, SEED_CATEGORIES, SEED_PRODUCTS } from './seed.data.js';

const SEED_ADVISORY_LOCK_ID = 74219031;

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedIfEmpty();
  }

  async seedIfEmpty(): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      await manager.query(
        `SELECT pg_advisory_xact_lock(${SEED_ADVISORY_LOCK_ID})`,
      );

      const brandCount = await manager.count(Brand);
      const categoryCount = await manager.count(Category);
      const productCount = await manager.count(Product);

      if (brandCount > 0 || categoryCount > 0 || productCount > 0) {
        return false;
      }

      const brandMap = new Map<string, Brand>();
      for (const name of SEED_BRANDS) {
        const savedBrand = await manager.save(
          Brand,
          manager.create(Brand, { name, isSeed: true }),
        );
        brandMap.set(name, savedBrand);
      }

      const categoryMap = new Map<string, Category>();
      for (const name of SEED_CATEGORIES) {
        const savedCategory = await manager.save(
          Category,
          manager.create(Category, { name, isSeed: true }),
        );
        categoryMap.set(name, savedCategory);
      }

      const productsToInsert = SEED_PRODUCTS.map((item) => {
        const brand = brandMap.get(item.brand);
        const category = categoryMap.get(item.category);
        if (!brand || !category) {
          throw new Error(`Invalid seed reference for product ${item.name}`);
        }
        return manager.create(Product, {
          name: item.name,
          price: item.price,
          stock: item.stock,
          brand,
          brandId: brand.id,
          category,
          categoryId: category.id,
          isSeed: true,
        });
      });

      await manager.save(Product, productsToInsert);
      return true;
    });
  }
}
