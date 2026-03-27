import express from 'express';
import cors from 'cors';
import { proxyRoutes } from './routes/proxy';
import { authRoutes } from './routes/auth';
import { authMiddleware } from './middleware/auth';

const PORT = process.env.GATEWAY_PORT ? parseInt(process.env.GATEWAY_PORT) : 3000;

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ service: 'gateway', status: 'ok', uptime: process.uptime() });
});

app.use('/auth', authRoutes());

app.use('/api/users', authMiddleware, proxyRoutes('USER_SERVICE_URL', 'http://localhost:3001'));
app.use('/api/orders', authMiddleware, proxyRoutes('ORDER_SERVICE_URL', 'http://localhost:3002'));
app.use('/api/payments', authMiddleware, proxyRoutes('PAYMENT_SERVICE_URL', 'http://localhost:3003'));

app.listen(PORT, () => {
  console.log(`API Gateway running on http://localhost:${PORT}`);
});

export default app;
