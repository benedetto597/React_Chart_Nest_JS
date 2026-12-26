import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Brand } from '../brand/entities/brand.entity.js';
import { Category } from '../category/entities/category.entity.js';
import { DEMO_PRODUCT_CAP_LOCK_ID, DemoService } from '../demo/demo.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/product.entity.js';

export interface ProductResponse {
  id: number;
  name: string;
  price: number;
  stock: number;
  brandId: number;
  categoryId: number;
  brand: { id: number; name: string };
  category: { id: number; name: string };
  isSeed: boolean;
  readOnly: boolean;
  createdAt: Date;
}

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    private readonly dataSource: DataSource,
    private readonly demoService: DemoService,
  ) {}

  private toResponse(product: Product): ProductResponse {
    return {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      stock: product.stock,
      brandId: product.brandId,
      categoryId: product.categoryId,
      brand: {
        id: product.brand.id,
        name: product.brand.name,
      },
      category: {
        id: product.category.id,
        name: product.category.name,
      },
      isSeed: product.isSeed,
      readOnly: product.isSeed,
      createdAt: product.createdAt,
    };
  }

  async create(createProductDto: CreateProductDto): Promise<ProductResponse> {
    if (this.demoService.isDemoMode()) {
      await this.demoService.cleanupExpired();
    }

    const [brand, category] = await Promise.all([
      createProductDto.brandId == null
        ? null
        : this.brandRepository.findOneBy({ id: createProductDto.brandId }),
      createProductDto.categoryId == null
        ? null
        : this.categoryRepository.findOneBy({
            id: createProductDto.categoryId,
          }),
    ]);

    if (!brand) {
      throw new BadRequestException(
        `Unknown brandId: ${createProductDto.brandId}`,
      );
    }
    if (!category) {
      throw new BadRequestException(
        `Unknown categoryId: ${createProductDto.categoryId}`,
      );
    }

    const saved = await this.dataSource.transaction(async (manager) => {
      if (this.demoService.isDemoMode()) {
        await manager.query(
          `SELECT pg_advisory_xact_lock(${DEMO_PRODUCT_CAP_LOCK_ID})`,
        );
      }

      const entity = manager.create(Product, {
        name: createProductDto.name.trim(),
        price: createProductDto.price,
        stock: createProductDto.stock,
        brand,
        brandId: brand.id,
        category,
        categoryId: category.id,
        isSeed: false,
      });

      const inserted = await manager.save(Product, entity);
      await this.demoService.enforceProductCap(manager, inserted.id);
      inserted.brand = brand;
      inserted.category = category;
      return inserted;
    });

    return this.toResponse(saved);
  }

  async findAll(): Promise<ProductResponse[]> {
    await this.demoService.cleanupExpired();
    const products = await this.productRepository.find({
      relations: ['brand', 'category'],
      order: { id: 'DESC' },
    });
    return products.map((product) => this.toResponse(product));
  }

  async findOne(id: number): Promise<ProductResponse> {
    const product =
      id == null
        ? null
        : await this.productRepository.findOne({
            where: { id },
            relations: ['brand', 'category'],
          });
    if (!product) {
      throw new NotFoundException(`Product #${id} not found`);
    }
    return this.toResponse(product);
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<ProductResponse> {
    const product =
      id == null
        ? null
        : await this.productRepository.findOne({
            where: { id },
            relations: ['brand', 'category'],
          });
    if (!product) {
      throw new NotFoundException(`Product #${id} not found`);
    }
    if (product.isSeed) {
      throw new ForbiddenException('Seed products are read-only');
    }

    if (updateProductDto.brandId !== undefined) {
      if (updateProductDto.brandId === null) {
        throw new BadRequestException('brandId must be an integer');
      }
      const brand = await this.brandRepository.findOneBy({
        id: updateProductDto.brandId,
      });
      if (!brand) {
        throw new BadRequestException(
          `Unknown brandId: ${updateProductDto.brandId}`,
        );
      }
      product.brand = brand;
      product.brandId = brand.id;
    }

    if (updateProductDto.categoryId !== undefined) {
      if (updateProductDto.categoryId === null) {
        throw new BadRequestException('categoryId must be an integer');
      }
      const category = await this.categoryRepository.findOneBy({
        id: updateProductDto.categoryId,
      });
      if (!category) {
        throw new BadRequestException(
          `Unknown categoryId: ${updateProductDto.categoryId}`,
        );
      }
      product.category = category;
      product.categoryId = category.id;
    }

    if (updateProductDto.name !== undefined) {
      if (typeof updateProductDto.name !== 'string') {
        throw new BadRequestException('name must be a string');
      }
      product.name = updateProductDto.name.trim();
    }
    if (updateProductDto.price !== undefined) {
      if (typeof updateProductDto.price !== 'number') {
        throw new BadRequestException('price must be a number');
      }
      product.price = updateProductDto.price;
    }
    if (updateProductDto.stock !== undefined) {
      if (typeof updateProductDto.stock !== 'number') {
        throw new BadRequestException('stock must be an integer');
      }
      product.stock = updateProductDto.stock;
    }

    const saved = await this.productRepository.save(product);
    return this.toResponse(saved);
  }

  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const product =
      id == null ? null : await this.productRepository.findOneBy({ id });
    if (!product) {
      throw new NotFoundException(`Product #${id} not found`);
    }
    if (product.isSeed) {
      throw new ForbiddenException('Seed products are read-only');
    }

    await this.productRepository.delete(id);
    return { deleted: true, id };
  }
}
