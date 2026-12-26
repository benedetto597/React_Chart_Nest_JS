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
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { Category } from './entities/category.entity.js';

export interface CategoryResponse {
  id: number;
  name: string;
  isSeed: boolean;
  readOnly: boolean;
  createdAt: Date;
}

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly demoService: DemoService,
  ) {}

  private toResponse(category: Category): CategoryResponse {
    return {
      id: category.id,
      name: category.name,
      isSeed: category.isSeed,
      readOnly: category.isSeed,
      createdAt: category.createdAt,
    };
  }

  async create(
    createCategoryDto: CreateCategoryDto,
  ): Promise<CategoryResponse> {
    const name = createCategoryDto.name.trim();

    if (this.demoService.isDemoMode()) {
      await this.demoService.cleanupExpired();
      const visitorCount = await this.categoryRepository.count({
        where: { isSeed: false },
      });
      if (visitorCount >= this.demoService.getMaxNonSeedEntities()) {
        throw new ConflictException(
          `Demo limit reached: maximum ${this.demoService.getMaxNonSeedEntities()} visitor categories allowed`,
        );
      }
    }

    const existing = await this.categoryRepository.findOne({ where: { name } });
    if (existing) {
      throw new ConflictException('Category name already exists');
    }

    try {
      const entity = this.categoryRepository.create({
        name,
        isSeed: false,
      });
      const saved = await this.categoryRepository.save(entity);
      return this.toResponse(saved);
    } catch (err: any) {
      if (err?.code === '23505') {
        throw new ConflictException('Category name already exists');
      }
      throw err;
    }
  }

  async findAll(): Promise<CategoryResponse[]> {
    await this.demoService.cleanupExpired();
    const categories = await this.categoryRepository.find({
      order: { id: 'ASC' },
    });
    return categories.map((category) => this.toResponse(category));
  }

  async findOne(id: number): Promise<CategoryResponse> {
    const category =
      id == null ? null : await this.categoryRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException(`Category #${id} not found`);
    }
    return this.toResponse(category);
  }

  async update(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<CategoryResponse> {
    const category =
      id == null ? null : await this.categoryRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException(`Category #${id} not found`);
    }
    if (category.isSeed) {
      throw new ForbiddenException('Seed categories are read-only');
    }

    if (updateCategoryDto.name !== undefined) {
      if (typeof updateCategoryDto.name !== 'string') {
        throw new BadRequestException('name must be a string');
      }
      const name = updateCategoryDto.name.trim();
      const existing = await this.categoryRepository.findOne({
        where: { name },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Category name already exists');
      }
      category.name = name;
    }

    try {
      const saved = await this.categoryRepository.save(category);
      return this.toResponse(saved);
    } catch (err: any) {
      if (err?.code === '23505') {
        throw new ConflictException('Category name already exists');
      }
      throw err;
    }
  }

  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const category =
      id == null ? null : await this.categoryRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException(`Category #${id} not found`);
    }
    if (category.isSeed) {
      throw new ForbiddenException('Seed categories are read-only');
    }

    const productCount = await this.productRepository.count({
      where: { categoryId: id },
    });
    if (productCount > 0) {
      throw new ConflictException(
        'Cannot delete category while products reference it',
      );
    }

    try {
      await this.categoryRepository.delete(id);
      return { deleted: true, id };
    } catch (err: any) {
      if (err?.code === '23503') {
        throw new ConflictException(
          'Cannot delete category while products reference it',
        );
      }
      throw err;
    }
  }
}
