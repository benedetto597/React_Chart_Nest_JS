import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Express } from 'express';
import { AppModule } from './app.module.js';

export interface CreateAppOptions {
  expressApp?: Express;
  enableSwagger?: boolean;
}

export async function createApp(
  options: CreateAppOptions = {},
): Promise<INestApplication> {
  const app = options.expressApp
    ? await NestFactory.create(
        AppModule,
        new ExpressAdapter(options.expressApp),
        { cors: true },
      )
    : await NestFactory.create(AppModule, { cors: true });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );

  if (options.enableSwagger) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Product Catalog API')
      .setDescription('REST API for the Product Catalog Dashboard')
      .setVersion('1.0')
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  return app;
}
