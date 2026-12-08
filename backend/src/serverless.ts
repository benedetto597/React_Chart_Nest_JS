import 'reflect-metadata';
import 'pg';
import * as express from 'express';
import { Request, Response } from 'express';
import { createApp } from './app.factory';

let cachedServerPromise: Promise<express.Express> | null = null;

async function getServer(): Promise<express.Express> {
  if (!cachedServerPromise) {
    cachedServerPromise = (async () => {
      const expressApp = express();
      const app = await createApp({
        expressApp,
        enableSwagger: false,
      });
      await app.init();
      return expressApp;
    })().catch((err) => {
      cachedServerPromise = null;
      throw err;
    });
  }

  return cachedServerPromise;
}

export async function handler(req: Request, res: Response): Promise<void> {
  let server: express.Express;
  try {
    server = await getServer();
  } catch (err) {
    console.error('Failed to initialize serverless NestJS instance:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          statusCode: 500,
          message: 'Internal server error',
        }),
      );
    }
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      res.off('finish', onDone);
      res.off('close', onDone);
      res.off('error', onError);
    };
    const onDone = () => {
      cleanup();
      resolve();
    };
    const onError = (err: Error) => {
      cleanup();
      reject(err);
    };

    res.once('finish', onDone);
    res.once('close', onDone);
    res.once('error', onError);
    server(req, res);
  });
}

export default handler;
