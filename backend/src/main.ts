import { createApp } from './app.factory.js';

async function bootstrap() {
  const app = await createApp({ enableSwagger: true });
  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
}
bootstrap();
