import { Buffer } from 'node:buffer';
import { fileURLToPath } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

function localApi(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (
        request: IncomingMessage,
        response: ServerResponse,
        next: (error?: Error) => void
      ) => {
        const requestUrl = request.url || '/';
        if (!requestUrl.startsWith('/api/')) {
          next();
          return;
        }

        try {
          const { default: api } = await server.ssrLoadModule('/api/index.ts');
          const url = new URL(requestUrl, `http://${request.headers.host || 'localhost'}`);
          url.searchParams.set('path', url.pathname.slice('/api/'.length));
          const headers = new Headers();

          for (const [name, value] of Object.entries(request.headers)) {
            if (Array.isArray(value)) {
              headers.set(name, value.join(', '));
            } else if (value) {
              headers.set(name, value);
            }
          }

          const chunks: Buffer[] = [];
          for await (const chunk of request) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const body = Buffer.concat(chunks);
          const method = request.method || 'GET';
          const apiRequest = new Request(url, {
            method,
            headers,
            body: method === 'GET' || method === 'HEAD'
              ? undefined
              : Uint8Array.from(body),
          });
          const apiResponse = await api.fetch(apiRequest);
          const responseHeaders = Object.fromEntries(apiResponse.headers.entries());
          response.writeHead(apiResponse.status, responseHeaders);
          response.end(Buffer.from(await apiResponse.arrayBuffer()));
        } catch (error) {
          next(error instanceof Error ? error : new Error(String(error)));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApi()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
