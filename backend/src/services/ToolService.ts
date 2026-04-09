import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ToolService {
  // Support Agent Tools
  async queryConversationHistory(userId: string, limit: number = 10) {
    const messages = await prisma.message.findMany({
      where: {
        conversation: {
          userId,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    return messages.reverse().map((msg) => ({
      role: msg.role,
      content: msg.content,
      timestamp: msg.createdAt,
    }));
  }

  async getCommonFAQs() {
    return [
      {
        question: 'How do I track my order?',
        answer: 'You can track your order using the tracking number provided in your order confirmation email.',
      },
      {
        question: 'What is your return policy?',
        answer: 'We offer a 30-day return policy on all items in their original condition.',
      },
      {
        question: 'How long does shipping take?',
        answer: 'Standard shipping takes 5-7 business days. Express shipping takes 2-3 business days.',
      },
      {
        question: 'Do you offer international shipping?',
        answer: 'Yes, we ship to most countries. Shipping costs and times vary by location.',
      },
    ];
  }

  // Order Agent Tools
  async fetchOrderDetails(orderId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return null;
    }

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      totalPrice: order.totalPrice,
      items: JSON.parse(order.items),
      trackingNumber: order.trackingNumber,
      estimatedDelivery: order.estimatedDelivery,
      createdAt: order.createdAt,
    };
  }

  async checkDeliveryStatus(orderId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return null;
    }

    const statusMessages: Record<string, string> = {
      pending: 'Your order is pending and will be processed soon.',
      processing: 'Your order is being prepared for shipment.',
      shipped: `Your order has been shipped. Tracking: ${order.trackingNumber}. Expected delivery: ${order.estimatedDelivery?.toDateString()}`,
      delivered: 'Your order has been delivered.',
      cancelled: 'Your order has been cancelled.',
    };

    return {
      status: order.status,
      message: statusMessages[order.status],
      trackingNumber: order.trackingNumber,
      estimatedDelivery: order.estimatedDelivery,
    };
  }

  async getOrdersByUser(userId: string) {
    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      totalPrice: order.totalPrice,
      createdAt: order.createdAt,
    }));
  }

  async getOrderByNumber(orderNumber: string) {
    const order = await prisma.order.findUnique({
      where: { orderNumber },
    });

    if (!order) {
      return null;
    }

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      totalPrice: order.totalPrice,
      items: JSON.parse(order.items),
      trackingNumber: order.trackingNumber,
      estimatedDelivery: order.estimatedDelivery,
      createdAt: order.createdAt,
    };
  }

  // Billing Agent Tools
  async getInvoiceDetails(invoiceId: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { payment: true },
    });

    if (!invoice) {
      return null;
    }

    return {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      amount: invoice.amount,
      status: invoice.status,
      dueDate: invoice.dueDate,
      issuedDate: invoice.issuedDate,
      items: JSON.parse(invoice.items),
    };
  }

  async checkRefundStatus(refundId: string) {
    const refund = await prisma.refund.findUnique({
      where: { id: refundId },
    });

    if (!refund) {
      return null;
    }

    const statusMessages: Record<string, string> = {
      pending: 'Your refund is being processed.',
      approved: 'Your refund has been approved and will be processed soon.',
      rejected: 'Your refund request has been rejected.',
      completed: 'Your refund has been completed and should appear in your account shortly.',
    };

    return {
      id: refund.id,
      amount: refund.amount,
      status: refund.status,
      message: statusMessages[refund.status],
      createdAt: refund.createdAt,
    };
  }

  async getPaymentsByUser(userId: string) {
    const payments = await prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return payments.map((payment) => ({
      id: payment.id,
      amount: payment.amount,
      status: payment.status,
      paymentMethod: payment.paymentMethod,
      createdAt: payment.createdAt,
    }));
  }

  async getInvoicesByUser(userId: string) {
    const invoices = await prisma.invoice.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return invoices.map((invoice) => ({
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      amount: invoice.amount,
      status: invoice.status,
      dueDate: invoice.dueDate,
      createdAt: invoice.createdAt,
    }));
  }
}

export const toolService = new ToolService();
