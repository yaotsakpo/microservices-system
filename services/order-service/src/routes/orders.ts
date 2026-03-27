import { Router, Request, Response } from 'express';
import { OrderService } from '../services/order-service';

export function orderRoutes(): Router {
  const router = Router();
  const orderService = new OrderService();

  router.get('/', (_req: Request, res: Response) => {
    const orders = orderService.getAll();
    res.json({ count: orders.length, orders });
  });

  router.get('/:id', (req: Request, res: Response) => {
    const order = orderService.getById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  });

  router.post('/', async (req: Request, res: Response) => {
    const { userId, items } = req.body;
    if (!userId || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'userId and items array are required' });
    }
    try {
      const order = await orderService.create(userId, items);
      res.status(201).json(order);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.patch('/:id/status', (req: Request, res: Response) => {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }
    const updated = orderService.updateStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(updated);
  });

  return router;
}
