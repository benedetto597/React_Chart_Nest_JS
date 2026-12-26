import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { BrandService } from './brand.service.js';

describe('BrandService', () => {
  let service: BrandService;
  let brandRepo: any;
  let productRepo: any;
  let demoService: any;

  beforeEach(() => {
    brandRepo = {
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
    service = new BrandService(brandRepo, productRepo, demoService);
  });

  it('rejects creating duplicate brand name with 409', async () => {
    brandRepo.findOne.mockResolvedValue({ id: 1, name: 'Aether Audio' });
    await expect(service.create({ name: 'Aether Audio' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('rejects creating beyond 20 non-seed brands in DEMO_MODE', async () => {
    demoService.isDemoMode.mockReturnValue(true);
    brandRepo.count.mockResolvedValue(20);
    await expect(service.create({ name: 'Overflow Brand' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('forbids updating or deleting a seed brand', async () => {
    brandRepo.findOneBy.mockResolvedValue({
      id: 1,
      name: 'Aether Audio',
      isSeed: true,
    });
    await expect(service.update(1, { name: 'Changed' })).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.remove(1)).rejects.toThrow(ForbiddenException);
  });

  it('rejects deleting a brand with associated products with 409', async () => {
    brandRepo.findOneBy.mockResolvedValue({
      id: 10,
      name: 'Visitor Brand',
      isSeed: false,
    });
    productRepo.count.mockResolvedValue(2);
    await expect(service.remove(10)).rejects.toThrow(ConflictException);
  });

  it('throws 404 when brand does not exist', async () => {
    brandRepo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
