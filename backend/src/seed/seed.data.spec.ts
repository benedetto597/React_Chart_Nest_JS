import { SEED_BRANDS, SEED_CATEGORIES, SEED_PRODUCTS } from './seed.data.js';

describe('seed.data', () => {
  it('defines exactly 6 brands, 5 categories, and 40 valid products', () => {
    expect(SEED_BRANDS).toHaveLength(6);
    expect(new Set(SEED_BRANDS).size).toBe(6);

    expect(SEED_CATEGORIES).toHaveLength(5);
    expect(new Set(SEED_CATEGORIES).size).toBe(5);

    expect(SEED_PRODUCTS).toHaveLength(40);

    const brandSet = new Set(SEED_BRANDS);
    const categorySet = new Set(SEED_CATEGORIES);

    for (const product of SEED_PRODUCTS) {
      expect(product.name.length).toBeGreaterThanOrEqual(1);
      expect(product.name.length).toBeLessThanOrEqual(80);
      expect(brandSet.has(product.brand)).toBe(true);
      expect(categorySet.has(product.category)).toBe(true);
      expect(product.price).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(product.stock)).toBe(true);
      expect(product.stock).toBeGreaterThanOrEqual(0);
      expect(product.stock).toBeLessThanOrEqual(1000000);
    }
  });
});
