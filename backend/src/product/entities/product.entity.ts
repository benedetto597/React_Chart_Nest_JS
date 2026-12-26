import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Brand } from '../../brand/entities/brand.entity.js';
import { Category } from '../../category/entities/category.entity.js';

const numericTransformer = {
  to: (value: number): number => value,
  from: (value: string | number | null): number =>
    value === null || value === undefined ? 0 : Number(value),
};

@Entity('product')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 80 })
  name: string;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    transformer: numericTransformer,
  })
  price: number;

  @Column({ type: 'int' })
  stock: number;

  @Column({ type: 'int' })
  brandId: number;

  @Column({ type: 'int' })
  categoryId: number;

  @ManyToOne(() => Brand, (brand) => brand.products, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'brandId' })
  brand: Relation<Brand>;

  @ManyToOne(() => Category, (category) => category.products, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'categoryId' })
  category: Relation<Category>;

  @Column({ type: 'boolean', default: false })
  isSeed: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'createdAt' })
  createdAt: Date;
}
