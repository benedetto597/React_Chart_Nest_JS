import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialCatalogSchema1700000000000 implements MigrationInterface {
  name = 'InitialCatalogSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "brand" (
        "id" SERIAL NOT NULL,
        "name" character varying(60) NOT NULL,
        "isSeed" boolean NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_5f468ae5696f07da025138e38f7" UNIQUE ("name"),
        CONSTRAINT "PK_a5d20765ddd942eb5de4eee2d7f" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "category" (
        "id" SERIAL NOT NULL,
        "name" character varying(60) NOT NULL,
        "isSeed" boolean NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_23c05c292c439d77b0de816b500" UNIQUE ("name"),
        CONSTRAINT "PK_9c4e4a89e3674fc9f382d733f03" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "product" (
        "id" SERIAL NOT NULL,
        "name" character varying(80) NOT NULL,
        "price" numeric(10,2) NOT NULL,
        "stock" integer NOT NULL,
        "brandId" integer NOT NULL,
        "categoryId" integer NOT NULL,
        "isSeed" boolean NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_bebc9158e480b949565b4dc7a82" PRIMARY KEY ("id"),
        CONSTRAINT "FK_bb7d3d9dc1fae40293795ae39d6" FOREIGN KEY ("brandId") REFERENCES "brand"("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_ff0c0301a95e517153df97f6812" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE RESTRICT
      )
    `);
  }

  public async down(): Promise<void> {
    throw new Error(
      'InitialCatalogSchema1700000000000 cannot be reverted to prevent data loss',
    );
  }
}
