import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DemoService } from '../demo/demo.service.js';

export interface BrandCountStat {
  name: string;
  count: number;
}

export interface CategoryValueStat {
  name: string;
  value: number;
}

export interface CatalogStatsResponse {
  productsByBrand: BrandCountStat[];
  stockValueByCategory: CategoryValueStat[];
  totals: {
    products: number;
    units: number;
    stockValue: number;
  };
}

@Injectable()
export class StatsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly demoService: DemoService,
  ) {}

  async getStats(): Promise<CatalogStatsResponse> {
    await this.demoService.cleanupExpired();

    const [brandRows, categoryRows, totalsRows] = await Promise.all([
      this.dataSource.query(`
        SELECT b.name AS name, COUNT(p.id)::int AS count
        FROM brand b
        LEFT JOIN product p ON p."brandId" = b.id
        GROUP BY b.id, b.name
        ORDER BY count DESC, b.name ASC
      `),
      this.dataSource.query(`
        SELECT c.name AS name, COALESCE(ROUND(SUM(p.price * p.stock), 2), 0) AS value
        FROM category c
        LEFT JOIN product p ON p."categoryId" = c.id
        GROUP BY c.id, c.name
        ORDER BY value DESC, c.name ASC
      `),
      this.dataSource.query(`
        SELECT
          COUNT(p.id)::int AS products,
          COALESCE(SUM(p.stock), 0) AS units,
          COALESCE(ROUND(SUM(p.price * p.stock), 2), 0) AS "stockValue"
        FROM product p
      `),
    ]);

    const totalsRow = totalsRows[0] || {
      products: 0,
      units: 0,
      stockValue: 0,
    };

    return {
      productsByBrand: brandRows.map(
        (row: { name: string; count: string | number }) => ({
          name: row.name,
          count: Number(row.count),
        }),
      ),
      stockValueByCategory: categoryRows.map(
        (row: { name: string; value: string | number }) => ({
          name: row.name,
          value: Number(row.value),
        }),
      ),
      totals: {
        products: Number(totalsRow.products),
        units: Number(totalsRow.units),
        stockValue: Number(totalsRow.stockValue),
      },
    };
  }
}
