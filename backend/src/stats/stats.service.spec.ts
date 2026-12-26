import { DataSource } from 'typeorm';
import { DemoService } from '../demo/demo.service.js';
import { StatsService } from './stats.service.js';

describe('StatsService', () => {
  it('runs demo cleanup and converts SQL aggregates to numbers', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([
        { name: 'Aether Audio', count: '7' },
        { name: 'Empty Brand', count: '0' },
      ])
      .mockResolvedValueOnce([
        { name: 'Audio', value: '12345.67' },
        { name: 'Empty Cat', value: '0' },
      ])
      .mockResolvedValueOnce([
        { products: '7', units: '150', stockValue: '12345.67' },
      ]);

    const cleanupExpired = vi.fn().mockResolvedValue(undefined);
    const service = new StatsService(
      { query } as unknown as DataSource,
      { cleanupExpired } as unknown as DemoService,
    );

    const stats = await service.getStats();

    expect(cleanupExpired).toHaveBeenCalledTimes(1);
    expect(stats).toEqual({
      productsByBrand: [
        { name: 'Aether Audio', count: 7 },
        { name: 'Empty Brand', count: 0 },
      ],
      stockValueByCategory: [
        { name: 'Audio', value: 12345.67 },
        { name: 'Empty Cat', value: 0 },
      ],
      totals: {
        products: 7,
        units: 150,
        stockValue: 12345.67,
      },
    });
  });
});
