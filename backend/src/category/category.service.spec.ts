import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CategoryService } from './category.service';

describe('CategoryService', () => {
  let service: CategoryService;
  let categoryRepo: any;
  let productRepo: any;
  let demoService: any;

  beforeEach(() => {
    categoryRepo = {
      count: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn((v) => v),
      save: jest.fn((v) => Promise.resolve({ id: 10, createdAt: new Date(), ...v })),
      delete: jest.fn(),
    };
    productRepo = {
      count: jest.fn(),
    };
    demoService = {
      isDemoMode: jest.fn().mockReturnValue(false),
      cleanupExpired: jest.fn().mockResolvedValue(undefined),
      getMaxNonSeedEntities: jest.fn().mockReturnValue(20),
    };
    service = new CategoryService(categoryRepo, productRepo, demoService);
  });

  it('rejects creating duplicate category name with 409', async () => {
    categoryRepo.findOne.mockResolvedValue({ id: 1, name: 'Audio' });
    await expect(service.create({ name: 'Audio' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('rejects creating beyond 20 non-seed categories in DEMO_MODE', async () => {
    demoService.isDemoMode.mockReturnValue(true);
    categoryRepo.count.mockResolvedValue(20);
    await expect(service.create({ name: 'Overflow Cat' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('forbids updating or deleting a seed category', async () => {
    categoryRepo.findOne.mockResolvedValue({
      id: 1,
      name: 'Audio',
      isSeed: true,
    });
    await expect(service.update(1, { name: 'Changed' })).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.remove(1)).rejects.toThrow(ForbiddenException);
  });

  it('rejects deleting a category with associated products with 409', async () => {
    categoryRepo.findOne.mockResolvedValue({
      id: 10,
      name: 'Visitor Category',
      isSeed: false,
    });
    productRepo.count.mockResolvedValue(1);
    await expect(service.remove(10)).rejects.toThrow(ConflictException);
  });

  it('throws 404 when category does not exist', async () => {
    categoryRepo.findOne.mockResolvedValue(undefined);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
