import { Router, Request, Response } from 'express';
import { PaymentService } from '../services/payment-service';

export function paymentRoutes(): Router {
  const router = Router();
  const paymentService = new PaymentService();

  router.post('/process', (req: Request, res: Response) => {
    const { orderId, userId, amount, currency } = req.body;
    if (!orderId || !userId || amount === undefined) {
      return res.status(400).json({ error: 'orderId, userId, and amount are required' });
    }
    const result = paymentService.processPayment({ orderId, userId, amount, currency: currency || 'USD' });
    res.status(201).json(result);
  });

  router.get('/:id', (req: Request, res: Response) => {
    const payment = paymentService.getById(req.params.id);
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.json(payment);
  });

  router.post('/:id/refund', (req: Request, res: Response) => {
    const result = paymentService.refund(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Payment not found or already refunded' });
    }
    res.json(result);
  });

  return router;
}
