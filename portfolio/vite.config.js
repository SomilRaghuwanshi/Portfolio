import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import cpProxyHandler from './api/cp-proxy.js';

function localCpProxyPlugin() {
  return {
    name: 'local-cp-proxy',
    configureServer(server) {
      server.middlewares.use('/api/cp-proxy', async (req, res) => {
        const url = new URL(req.url || '/', 'http://localhost');
        req.query = Object.fromEntries(url.searchParams.entries());
        const wrappedRes = {
          statusCode: 200,
          setHeader(k, v) {
            res.setHeader(k, v);
          },
          status(code) {
            this.statusCode = code;
            return this;
          },
          json(payload) {
            res.statusCode = this.statusCode;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(payload));
          },
        };
        await cpProxyHandler(req, wrappedRes);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localCpProxyPlugin()],
});
