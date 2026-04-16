/**
 * Local CORS proxy for Medora mobile web development.
 * Forwards requests to the Railway backend and injects CORS headers.
 * Uses only Node.js built-ins — no npm install required.
 *
 * Usage:
 *   node scripts/dev-proxy.js          (default port 8090)
 *   PORT=9000 node scripts/dev-proxy.js
 */

const http = require('http');
const https = require('https');

const PROXY_PORT = process.env.PORT ? parseInt(process.env.PORT) : 8090;
const RAILWAY_HOST = 'web-production-3d0925.up.railway.app';

const CORS_HEADERS = {
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept, X-Requested-With',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Max-Age': '86400',
};

const server = http.createServer((req, res) => {
  const origin = req.headers.origin || '*';

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': origin,
      ...CORS_HEADERS,
    });
    res.end();
    return;
  }

  console.log(`[Proxy] ${req.method} ${req.url}`);

  const options = {
    hostname: RAILWAY_HOST,
    port: 443,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: RAILWAY_HOST,
    },
  };

  const proxyReq = https.request(options, (proxyRes) => {
    const responseHeaders = {
      ...proxyRes.headers,
      'Access-Control-Allow-Origin': origin,
      ...CORS_HEADERS,
    };
    res.writeHead(proxyRes.statusCode, responseHeaders);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on('error', (err) => {
    console.error('[Proxy] Request error:', err.message);
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Proxy error', detail: err.message }));
    }
  });

  req.pipe(proxyReq, { end: true });
});

server.listen(PROXY_PORT, () => {
  console.log('');
  console.log('  Medora Dev Proxy');
  console.log(`  Listening : http://localhost:${PROXY_PORT}`);
  console.log(`  Forwarding: https://${RAILWAY_HOST}`);
  console.log('');
  console.log('  Set EXPO_PUBLIC_API_URL=http://localhost:' + PROXY_PORT + '/api/v1');
  console.log('  in your .env.local to use this proxy.');
  console.log('');
});
