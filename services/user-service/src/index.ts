import express from 'express';
import { userRoutes } from './routes/users';

const PORT = process.env.USER_SERVICE_PORT ? parseInt(process.env.USER_SERVICE_PORT) : 3001;

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ service: 'user-service', status: 'ok', uptime: process.uptime() });
});

app.use('/', userRoutes());

app.listen(PORT, () => {
  console.log(`User Service running on http://localhost:${PORT}`);
});

export default app;
