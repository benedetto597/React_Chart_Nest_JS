import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ProductService } from './product.service.js';

describe('ProductService', () => {
  let service: ProductService;
  let productRepo: any;
  let brandRepo: any;
  let categoryRepo: any;
  let dataSource: any;
  let demoService: any;

  beforeEach(() => {
    productRepo = {
      find: vi.fn(),
      findOne: vi.fn(),
      findOneBy: vi.fn(),
      save: vi.fn((v) => Promise.resolve(v)),
      delete: vi.fn(),
    };
    brandRepo = {
      findOneBy: vi.fn(),
    };
    categoryRepo = {
      findOneBy: vi.fn(),
    };
    const manager = {
      query: vi.fn().mockResolvedValue([]),
      create: vi.fn((_entity, v) => v),
      save: vi.fn((_entity, v) =>
        Promise.resolve({ id: 41, createdAt: new Date(), ...v }),
      ),
    };
    dataSource = {
      transaction: vi.fn((cb) => cb(manager)),
    };
    demoService = {
      isDemoMode: vi.fn().mockReturnValue(false),
      cleanupExpired: vi.fn().mockResolvedValue(undefined),
      enforceProductCap: vi.fn().mockResolvedValue(undefined),
    };
    service = new ProductService(
      productRepo,
      brandRepo,
      categoryRepo,
      dataSource,
      demoService,
    );
  });

  it('rejects unknown brandId with 400', async () => {
    brandRepo.findOneBy.mockResolvedValue(null);
    categoryRepo.findOneBy.mockResolvedValue({ id: 1, name: 'Audio' });

    await expect(
      service.create({
        name: 'Widget',
        price: 19.99,
        stock: 5,
        brandId: 999,
        categoryId: 1,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates a visitor product with nested brand/category and numeric price', async () => {
    brandRepo.findOneBy.mockResolvedValue({ id: 1, name: 'Aether Audio' });
    categoryRepo.findOneBy.mockResolvedValue({ id: 2, name: 'Audio' });

    const created = await service.create({
      name: 'Widget',
      price: 49.95,
      stock: 10,
      brandId: 1,
      categoryId: 2,
    });

    expect(created.price).toBe(49.95);
    expect(typeof created.price).toBe('number');
    expect(created.brand).toEqual({ id: 1, name: 'Aether Audio' });
    expect(created.category).toEqual({ id: 2, name: 'Audio' });
    expect(created.isSeed).toBe(false);
    expect(created.readOnly).toBe(false);
  });

  it('forbids updating or deleting a seed product', async () => {
    const seedProduct = {
      id: 1,
      name: 'Seed Item',
      price: 100,
      stock: 5,
      brandId: 1,
      categoryId: 1,
      brand: { id: 1, name: 'Aether Audio' },
      category: { id: 1, name: 'Audio' },
      isSeed: true,
    };
    productRepo.findOne.mockResolvedValue(seedProduct);
    productRepo.findOneBy.mockResolvedValue(seedProduct);

    await expect(service.update(1, { name: 'Edited' })).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.remove(1)).rejects.toThrow(ForbiddenException);
  });

  it('throws 404 when product is missing', async () => {
    productRepo.findOne.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
