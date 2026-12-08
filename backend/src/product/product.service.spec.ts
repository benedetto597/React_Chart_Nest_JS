import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let productRepo: any;
  let brandRepo: any;
  let categoryRepo: any;
  let connection: any;
  let demoService: any;

  beforeEach(() => {
    productRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn((v) => Promise.resolve(v)),
      delete: jest.fn(),
    };
    brandRepo = {
      findOne: jest.fn(),
    };
    categoryRepo = {
      findOne: jest.fn(),
    };
    const manager = {
      query: jest.fn().mockResolvedValue([]),
      create: jest.fn((_entity, v) => v),
      save: jest.fn((_entity, v) =>
        Promise.resolve({ id: 41, createdAt: new Date(), ...v }),
      ),
    };
    connection = {
      transaction: jest.fn((cb) => cb(manager)),
    };
    demoService = {
      isDemoMode: jest.fn().mockReturnValue(false),
      cleanupExpired: jest.fn().mockResolvedValue(undefined),
      enforceProductCap: jest.fn().mockResolvedValue(undefined),
    };
    service = new ProductService(
      productRepo,
      brandRepo,
      categoryRepo,
      connection,
      demoService,
    );
  });

  it('rejects unknown brandId with 400', async () => {
    brandRepo.findOne.mockResolvedValue(undefined);
    categoryRepo.findOne.mockResolvedValue({ id: 1, name: 'Audio' });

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
    brandRepo.findOne.mockResolvedValue({ id: 1, name: 'Aether Audio' });
    categoryRepo.findOne.mockResolvedValue({ id: 2, name: 'Audio' });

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
    productRepo.findOne.mockResolvedValue({
      id: 1,
      name: 'Seed Item',
      price: 100,
      stock: 5,
      brandId: 1,
      categoryId: 1,
      brand: { id: 1, name: 'Aether Audio' },
      category: { id: 1, name: 'Audio' },
      isSeed: true,
    });

    await expect(service.update(1, { name: 'Edited' })).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.remove(1)).rejects.toThrow(ForbiddenException);
  });

  it('throws 404 when product is missing', async () => {
    productRepo.findOne.mockResolvedValue(undefined);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
