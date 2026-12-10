import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Attaches /api/mandi serverless handler to both Vite dev & preview servers
 * so local development and Docker preview execute the exact same Agmarknet route as Vercel
 * without ever exposing server API keys to the client bundle.
 */
function attachMandiApiMiddleware(server, mode) {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.DATA_GOV_IN_API_KEY && !process.env.DATA_GOV_IN_API_KEY) {
    process.env.DATA_GOV_IN_API_KEY = env.DATA_GOV_IN_API_KEY;
  }

  server.middlewares.use('/api/mandi', async (req, res, next) => {
    try {
      const urlObj = new URL(req.url || '/', 'http://localhost');
      const query = Object.fromEntries(urlObj.searchParams.entries());
      const { default: handler } = await import('./api/mandi.js');

      const adaptedReq = {
        method: req.method || 'GET',
        query,
        headers: req.headers,
      };

      const adaptedRes = {
        statusCode: 200,
        setHeader: (k, v) => res.setHeader(k, v),
        status(code) {
          this.statusCode = code;
          res.statusCode = code;
          return this;
        },
        json(payload) {
          if (!res.headersSent) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
          }
          res.end(JSON.stringify(payload));
          return this;
        },
        end(chunk) {
          res.end(chunk);
          return this;
        },
      };

      await handler(adaptedReq, adaptedRes);
    } catch (err) {
      next(err);
    }
  });
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      name: 'local-mandi-api',
      configureServer(server) {
        attachMandiApiMiddleware(server, mode);
      },
      configurePreviewServer(server) {
        attachMandiApiMiddleware(server, mode);
      },
    },
  ],
  server: {
    port: 3000,
    open: false,
    host: true,
  },
}));
