import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CategoryService } from './category.service.js';

describe('CategoryService', () => {
  let service: CategoryService;
  let categoryRepo: any;
  let productRepo: any;
  let demoService: any;

  beforeEach(() => {
    categoryRepo = {
      count: vi.fn(),
      findOne: vi.fn(),
      findOneBy: vi.fn(),
      find: vi.fn(),
      create: vi.fn((v) => v),
      save: vi.fn((v) =>
        Promise.resolve({ id: 10, createdAt: new Date(), ...v }),
      ),
      delete: vi.fn(),
    };
    productRepo = {
      count: vi.fn(),
    };
    demoService = {
      isDemoMode: vi.fn().mockReturnValue(false),
      cleanupExpired: vi.fn().mockResolvedValue(undefined),
      getMaxNonSeedEntities: vi.fn().mockReturnValue(20),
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
    categoryRepo.findOneBy.mockResolvedValue({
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
    categoryRepo.findOneBy.mockResolvedValue({
      id: 10,
      name: 'Visitor Category',
      isSeed: false,
    });
    productRepo.count.mockResolvedValue(1);
    await expect(service.remove(10)).rejects.toThrow(ConflictException);
  });

  it('throws 404 when category does not exist', async () => {
    categoryRepo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
