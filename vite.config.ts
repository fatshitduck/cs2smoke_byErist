import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(text));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function cs2smokeLocalSyncPlugin(): Plugin {
  return {
    name: 'cs2smoke-local-sync',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'POST') {
          return next();
        }

        const url = req.url?.split('?')[0];
        if (url === '/__api/save-maps') {
          try {
            const body = (await readJsonBody(req)) as { maps?: unknown };
            if (!Array.isArray(body?.maps)) {
              return sendJson(res, 400, { ok: false, error: 'Invalid maps array' });
            }
            const target = path.resolve(process.cwd(), 'src/data/maps.ts');
            const tsSource =
              `import type { Cs2MapInfo } from '../types/cs2';\n\n` +
              `export const CS2_MAPS: Cs2MapInfo[] = ${JSON.stringify(body.maps, null, 2)};\n`;
            fs.writeFileSync(target, tsSource, 'utf8');
            return sendJson(res, 200, { ok: true, file: 'src/data/maps.ts' });
          } catch (err) {
            return sendJson(res, 500, { ok: false, error: String(err) });
          }
        }

        if (url === '/__api/save-lineups') {
          try {
            const body = (await readJsonBody(req)) as { lineups?: unknown };
            if (!Array.isArray(body?.lineups)) {
              return sendJson(res, 400, { ok: false, error: 'Invalid lineups array' });
            }
            const target = path.resolve(process.cwd(), 'src/data/lineups.ts');
            const tsSource =
              `import type { Lineup } from '../types/cs2';\n\n` +
              `export const DEFAULT_LINEUPS: Lineup[] = ${JSON.stringify(body.lineups, null, 2)};\n`;
            fs.writeFileSync(target, tsSource, 'utf8');
            return sendJson(res, 200, { ok: true, file: 'src/data/lineups.ts' });
          } catch (err) {
            return sendJson(res, 500, { ok: false, error: String(err) });
          }
        }

        return next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), cs2smokeLocalSyncPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react/')) {
            return 'vendor-icons';
          }
        },
      },
    },
  },
});
