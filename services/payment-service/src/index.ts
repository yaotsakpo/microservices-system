import express from 'express';
import { paymentRoutes } from './routes/payments';

const PORT = process.env.PAYMENT_SERVICE_PORT ? parseInt(process.env.PAYMENT_SERVICE_PORT) : 3003;

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ service: 'payment-service', status: 'ok', uptime: process.uptime() });
});

app.use('/', paymentRoutes());

app.listen(PORT, () => {
  console.log(`Payment Service running on http://localhost:${PORT}`);
});

export default app;
