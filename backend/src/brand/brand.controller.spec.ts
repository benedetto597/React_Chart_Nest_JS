import { Test, TestingModule } from '@nestjs/testing';
import { BrandController } from './brand.controller.js';
import { BrandService } from './brand.service.js';

describe('BrandController', () => {
  let controller: BrandController;
  const mockBrandService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BrandController],
      providers: [{ provide: BrandService, useValue: mockBrandService }],
    }).compile();

    controller = module.get<BrandController>(BrandController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
