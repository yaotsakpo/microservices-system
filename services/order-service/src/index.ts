import express from 'express';
import { orderRoutes } from './routes/orders';

const PORT = process.env.ORDER_SERVICE_PORT ? parseInt(process.env.ORDER_SERVICE_PORT) : 3002;

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ service: 'order-service', status: 'ok', uptime: process.uptime() });
});

app.use('/', orderRoutes());

app.listen(PORT, () => {
  console.log(`Order Service running on http://localhost:${PORT}`);
});

export default app;
