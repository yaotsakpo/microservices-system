import { Router, Request, Response } from 'express';
import http from 'http';
import { URL } from 'url';

export function proxyRoutes(envVar: string, defaultUrl: string): Router {
  const router = Router();
  const targetBase = process.env[envVar] || defaultUrl;

  router.all('*', (req: Request, res: Response) => {
    const targetUrl = new URL(req.originalUrl.replace(/^\/api\/\w+/, ''), targetBase);
    
    const options: http.RequestOptions = {
      hostname: targetUrl.hostname,
      port: targetUrl.port,
      path: targetUrl.pathname + targetUrl.search,
      method: req.method,
      headers: {
        ...req.headers,
        host: targetUrl.host,
      },
    };

    const proxyReq = http.request(options, (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', (err) => {
      console.error(`Proxy error to ${targetBase}: ${err.message}`);
      res.status(502).json({ error: 'Service unavailable', target: targetBase });
    });

    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      const body = JSON.stringify(req.body);
      proxyReq.setHeader('Content-Type', 'application/json');
      proxyReq.setHeader('Content-Length', Buffer.byteLength(body));
      proxyReq.write(body);
    }

    proxyReq.end();
  });

  return router;
}
