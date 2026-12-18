import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import type { Request, Response } from 'express';
import { createApiApp } from './server/createApp.ts';

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const { app } = createApiApp();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.get(['/xadmin.php', '/xadmin', '/admin'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'index.html');
        const rawHtml = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portal Layanan Keimigrasian running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
