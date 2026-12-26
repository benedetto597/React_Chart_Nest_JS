import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../product/entities/product.entity.js';
import { BrandController } from './brand.controller.js';
import { BrandService } from './brand.service.js';
import { Brand } from './entities/brand.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Brand, Product])],
  controllers: [BrandController],
  providers: [BrandService],
  exports: [TypeOrmModule],
})
export class BrandModule {}
