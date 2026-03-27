import { v4 as uuidv4 } from 'uuid';
import http from 'http';

interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  status: string;
  paymentId: string | null;
  createdAt: string;
}

export class OrderService {
  private orders: Map<string, Order> = new Map();

  getAll(): Order[] {
    return Array.from(this.orders.values());
  }

  getById(id: string): Order | undefined {
    return this.orders.get(id);
  }

  async create(userId: string, items: OrderItem[]): Promise<Order> {
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order: Order = {
      id: uuidv4(),
      userId,
      items,
      total,
      status: 'pending',
      paymentId: null,
      createdAt: new Date().toISOString(),
    };

    // Call payment-service to process payment
    try {
      const paymentResult = await this.requestPayment(order.id, userId, total);
      order.paymentId = paymentResult.paymentId;
      order.status = paymentResult.status === 'completed' ? 'confirmed' : 'payment_failed';
    } catch (error) {
      console.error(`Payment service error: ${(error as Error).message}`);
      order.status = 'payment_pending';
    }

    this.orders.set(order.id, order);
    return order;
  }

  updateStatus(id: string, status: string): Order | null {
    const order = this.orders.get(id);
    if (!order) return null;
    order.status = status;
    this.orders.set(id, order);
    return order;
  }

  private requestPayment(orderId: string, userId: string, amount: number): Promise<{ paymentId: string; status: string }> {
    const paymentUrl = process.env.PAYMENT_SERVICE_URL || 'http://localhost:3003';

    return new Promise((resolve, reject) => {
      const body = JSON.stringify({ orderId, userId, amount, currency: 'USD' });

      const req = http.request(
        `${paymentUrl}/process`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(body),
          },
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            try {
              resolve(JSON.parse(data));
            } catch {
              reject(new Error('Invalid response from payment service'));
            }
          });
        }
      );

      req.on('error', (err) => reject(err));
      req.write(body);
      req.end();
    });
  }
}
