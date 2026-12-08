import { Injectable } from '@nestjs/common';
import { Connection, EntityManager } from 'typeorm';

export const DEMO_MAX_NON_SEED_ENTITIES = 20;
export const DEMO_PRODUCT_CAP_LOCK_ID = 74219032;

@Injectable()
export class DemoService {
  constructor(private readonly connection: Connection) {}

  isDemoMode(): boolean {
    return process.env.DEMO_MODE === 'true';
  }

  getTtlHours(): number {
    const parsed = Number(process.env.DEMO_TTL_HOURS);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 24;
  }

  getMaxProducts(): number {
    const parsed = Number(process.env.MAX_PRODUCTS);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 100;
  }

  getMaxNonSeedEntities(): number {
    return DEMO_MAX_NON_SEED_ENTITIES;
  }

  async cleanupExpired(): Promise<void> {
    if (!this.isDemoMode()) {
      return;
    }

    const ttlHours = this.getTtlHours();

    await this.connection.query(
      `DELETE FROM product WHERE "isSeed" = false AND "createdAt" < NOW() - ($1 * INTERVAL '1 hour')`,
      [ttlHours],
    );

    await this.connection.query(
      `DELETE FROM brand b
       WHERE b."isSeed" = false
         AND b."createdAt" < NOW() - ($1 * INTERVAL '1 hour')
         AND NOT EXISTS (SELECT 1 FROM product p WHERE p."brandId" = b.id)`,
      [ttlHours],
    );

    await this.connection.query(
      `DELETE FROM category c
       WHERE c."isSeed" = false
         AND c."createdAt" < NOW() - ($1 * INTERVAL '1 hour')
         AND NOT EXISTS (SELECT 1 FROM product p WHERE p."categoryId" = c.id)`,
      [ttlHours],
    );
  }

  async enforceProductCap(
    manager: EntityManager,
    keepProductId: number,
  ): Promise<void> {
    if (!this.isDemoMode()) {
      return;
    }

    const maxProducts = this.getMaxProducts();
    const rows = await manager.query(
      `SELECT COUNT(*)::int AS count FROM product`,
    );
    const total = Number(rows[0]?.count ?? 0);

    if (total > maxProducts) {
      const excess = total - maxProducts;
      await manager.query(
        `DELETE FROM product
         WHERE id IN (
           SELECT id FROM product
           WHERE "isSeed" = false AND id <> $1
           ORDER BY "createdAt" ASC, id ASC
           LIMIT $2
         )`,
        [keepProductId, excess],
      );
    }
  }
}
