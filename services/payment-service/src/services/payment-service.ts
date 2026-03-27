import { v4 as uuidv4 } from 'uuid';

interface PaymentRequest {
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
}

interface Payment {
  paymentId: string;
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  status: string;
  method: string;
  transactionRef: string;
  createdAt: string;
}

export class PaymentService {
  private payments: Map<string, Payment> = new Map();

  processPayment(request: PaymentRequest): Payment {
    // Simulate payment processing with mock logic
    const shouldSucceed = Math.random() > 0.1; // 90% success rate

    const payment: Payment = {
      paymentId: uuidv4(),
      orderId: request.orderId,
      userId: request.userId,
      amount: request.amount,
      currency: request.currency,
      status: shouldSucceed ? 'completed' : 'failed',
      method: 'card_mock',
      transactionRef: `txn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
    };

    this.payments.set(payment.paymentId, payment);
    console.log(`[Payment] ${payment.status.toUpperCase()}: $${payment.amount} for order ${payment.orderId}`);
    return payment;
  }

  getById(id: string): Payment | undefined {
    return this.payments.get(id);
  }

  refund(id: string): Payment | null {
    const payment = this.payments.get(id);
    if (!payment || payment.status === 'refunded') return null;

    payment.status = 'refunded';
    this.payments.set(id, payment);
    console.log(`[Payment] REFUNDED: $${payment.amount} for order ${payment.orderId}`);
    return payment;
  }
}
