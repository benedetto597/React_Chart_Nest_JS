import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DemoService } from '../demo/demo.service.js';
import { Product } from '../product/entities/product.entity.js';
import { CreateBrandDto } from './dto/create-brand.dto.js';
import { UpdateBrandDto } from './dto/update-brand.dto.js';
import { Brand } from './entities/brand.entity.js';

export interface BrandResponse {
  id: number;
  name: string;
  isSeed: boolean;
  readOnly: boolean;
  createdAt: Date;
}

@Injectable()
export class BrandService {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly demoService: DemoService,
  ) {}

  private toResponse(brand: Brand): BrandResponse {
    return {
      id: brand.id,
      name: brand.name,
      isSeed: brand.isSeed,
      readOnly: brand.isSeed,
      createdAt: brand.createdAt,
    };
  }

  async create(createBrandDto: CreateBrandDto): Promise<BrandResponse> {
    const name = createBrandDto.name.trim();

    if (this.demoService.isDemoMode()) {
      await this.demoService.cleanupExpired();
      const visitorCount = await this.brandRepository.count({
        where: { isSeed: false },
      });
      if (visitorCount >= this.demoService.getMaxNonSeedEntities()) {
        throw new ConflictException(
          `Demo limit reached: maximum ${this.demoService.getMaxNonSeedEntities()} visitor brands allowed`,
        );
      }
    }

    const existing = await this.brandRepository.findOne({ where: { name } });
    if (existing) {
      throw new ConflictException('Brand name already exists');
    }

    try {
      const entity = this.brandRepository.create({
        name,
        isSeed: false,
      });
      const saved = await this.brandRepository.save(entity);
      return this.toResponse(saved);
    } catch (err: any) {
      if (err?.code === '23505') {
        throw new ConflictException('Brand name already exists');
      }
      throw err;
    }
  }

  async findAll(): Promise<BrandResponse[]> {
    await this.demoService.cleanupExpired();
    const brands = await this.brandRepository.find({
      order: { id: 'ASC' },
    });
    return brands.map((brand) => this.toResponse(brand));
  }

  async findOne(id: number): Promise<BrandResponse> {
    const brand =
      id == null ? null : await this.brandRepository.findOneBy({ id });
    if (!brand) {
      throw new NotFoundException(`Brand #${id} not found`);
    }
    return this.toResponse(brand);
  }

  async update(
    id: number,
    updateBrandDto: UpdateBrandDto,
  ): Promise<BrandResponse> {
    const brand =
      id == null ? null : await this.brandRepository.findOneBy({ id });
    if (!brand) {
      throw new NotFoundException(`Brand #${id} not found`);
    }
    if (brand.isSeed) {
      throw new ForbiddenException('Seed brands are read-only');
    }

    if (updateBrandDto.name !== undefined) {
      if (typeof updateBrandDto.name !== 'string') {
        throw new BadRequestException('name must be a string');
      }
      const name = updateBrandDto.name.trim();
      const existing = await this.brandRepository.findOne({ where: { name } });
      if (existing && existing.id !== id) {
        throw new ConflictException('Brand name already exists');
      }
      brand.name = name;
    }

    try {
      const saved = await this.brandRepository.save(brand);
      return this.toResponse(saved);
    } catch (err: any) {
      if (err?.code === '23505') {
        throw new ConflictException('Brand name already exists');
      }
      throw err;
    }
  }

  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const brand =
      id == null ? null : await this.brandRepository.findOneBy({ id });
    if (!brand) {
      throw new NotFoundException(`Brand #${id} not found`);
    }
    if (brand.isSeed) {
      throw new ForbiddenException('Seed brands are read-only');
    }

    const productCount = await this.productRepository.count({
      where: { brandId: id },
    });
    if (productCount > 0) {
      throw new ConflictException(
        'Cannot delete brand while products reference it',
      );
    }

    try {
      await this.brandRepository.delete(id);
      return { deleted: true, id };
    } catch (err: any) {
      if (err?.code === '23503') {
        throw new ConflictException(
          'Cannot delete brand while products reference it',
        );
      }
      throw err;
    }
  }
}
