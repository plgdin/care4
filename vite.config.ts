import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import dotenv from 'dotenv';

function resolveApiHandlerPath(pathname: string): string | null {
  const rel = pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');
  if (!rel || rel.includes('..')) return null;

  const direct = resolve(process.cwd(), 'api', `${rel}.ts`);
  if (existsSync(direct)) return direct;

  const index = resolve(process.cwd(), 'api', rel, 'index.ts');
  if (existsSync(index)) return index;

  return null;
}

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolveBody, rejectBody) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      if (chunks.length === 0) return resolveBody(undefined);
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        resolveBody(JSON.parse(raw));
      } catch {
        resolveBody(undefined);
      }
    });
    req.on('error', rejectBody);
  });
}

function enhanceResponse(res: ServerResponse) {
  const enhanced = res as ServerResponse & {
    status: (code: number) => typeof enhanced;
    json: (body: unknown) => void;
    send: (body: unknown) => void;
  };
  enhanced.status = (code: number) => {
    res.statusCode = code;
    return enhanced;
  };
  enhanced.json = (body: unknown) => {
    if (!res.hasHeader('Content-Type')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify(body));
  };
  enhanced.send = (body: unknown) => {
    if (typeof body === 'string' || Buffer.isBuffer(body)) {
      res.end(body);
      return;
    }
    enhanced.json(body);
  };
  return enhanced;
}

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    react(),
    {
      // Vercel rewrites /admin -> /admin.html and serves /api/* functions; mirror both in `vite dev`.
      name: 'care4-dev-server',
      configureServer(server) {
        dotenv.config({ path: '.env.local', quiet: true });
        dotenv.config({ quiet: true });

        server.middlewares.use(async (req, res, next) => {
          const rawUrl = req.url ?? '/';
          const parsed = new URL(rawUrl, 'http://localhost');

          if (parsed.pathname === '/admin' || parsed.pathname === '/admin/') {
            req.url = '/admin.html';
            return next();
          }

          if (!parsed.pathname.startsWith('/api/')) {
            return next();
          }

          const filePath = resolveApiHandlerPath(parsed.pathname);
          if (!filePath) return next();

          try {
            const mod = (await server.ssrLoadModule(filePath)) as {
              default?: (req: unknown, res: unknown) => Promise<unknown>;
              config?: { api?: { bodyParser?: false | { sizeLimit?: string } } };
            };
            if (typeof mod.default !== 'function') return next();

            const query: Record<string, string | string[]> = {};
            for (const [key, value] of parsed.searchParams.entries()) {
              const prev = query[key];
              query[key] = prev === undefined ? value : Array.isArray(prev) ? [...prev, value] : [prev, value];
            }

            const reqWithExtras = req as IncomingMessage & {
              query: Record<string, string | string[]>;
              body?: unknown;
            };
            reqWithExtras.query = query;

            const shouldParseBody =
              mod.config?.api?.bodyParser !== false &&
              req.method !== 'GET' &&
              req.method !== 'HEAD' &&
              String(req.headers['content-type'] ?? '').includes('application/json');

            if (shouldParseBody) {
              reqWithExtras.body = await readJsonBody(req);
            }

            await mod.default(reqWithExtras, enhanceResponse(res));
          } catch (error) {
            console.error('[dev-api]', parsed.pathname, error);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: 'Local API handler error' }));
            }
          }
        });
      }
    }
  ],
  server: {
    port: 3000,
    open: false
  },
  build: {
    rollupOptions: {
      input: isSsrBuild
        ? undefined
        : {
            main: resolve(process.cwd(), 'index.html'),
            admin: resolve(process.cwd(), 'admin.html')
          },
      output: isSsrBuild
        ? undefined
        : {
            manualChunks: {
              'vendor-react': ['react', 'react-dom'],
              'vendor-lucide': ['lucide-react'],
              'vendor-motion': ['motion']
            }
          }
    }
  }
}));
