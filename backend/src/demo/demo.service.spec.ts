import { DataSource, EntityManager } from 'typeorm';
import { DemoService } from './demo.service.js';

describe('DemoService', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('skips cleanup when DEMO_MODE is not true', async () => {
    delete process.env.DEMO_MODE;
    const query = vi.fn();
    const service = new DemoService({ query } as unknown as DataSource);

    await service.cleanupExpired();
    expect(query).not.toHaveBeenCalled();
  });

  it('deletes expired non-seed products before orphan brands and categories', async () => {
    process.env.DEMO_MODE = 'true';
    process.env.DEMO_TTL_HOURS = '12';
    const query = vi.fn().mockResolvedValue([]);
    const service = new DemoService({ query } as unknown as DataSource);

    await service.cleanupExpired();

    expect(query).toHaveBeenCalledTimes(3);
    expect(query.mock.calls[0][0]).toContain('DELETE FROM product');
    expect(query.mock.calls[0][1]).toEqual([12]);
    expect(query.mock.calls[1][0]).toContain('DELETE FROM brand');
    expect(query.mock.calls[2][0]).toContain('DELETE FROM category');
  });

  it('evicts oldest non-seed products when total exceeds MAX_PRODUCTS', async () => {
    process.env.DEMO_MODE = 'true';
    process.env.MAX_PRODUCTS = '50';
    const service = new DemoService({
      query: vi.fn(),
    } as unknown as DataSource);

    const managerQuery = vi
      .fn()
      .mockResolvedValueOnce([{ count: 52 }])
      .mockResolvedValueOnce([]);
    const manager = { query: managerQuery } as unknown as EntityManager;

    await service.enforceProductCap(manager, 99);

    expect(managerQuery).toHaveBeenCalledTimes(2);
    expect(managerQuery.mock.calls[1][0]).toContain('"isSeed" = false');
    expect(managerQuery.mock.calls[1][1]).toEqual([99, 2]);
  });
});
