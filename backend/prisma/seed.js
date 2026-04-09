import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with sample data...');

  // Create sample orders
  const orders = await Promise.all([
    prisma.order.create({
      data: {
        userId: 'user1',
        orderNumber: 'ORD-2024-001',
        status: 'shipped',
        totalPrice: 149.99,
        items: JSON.stringify([
          { productId: 'prod1', name: 'Wireless Headphones', quantity: 1, price: 149.99 }
        ]),
        trackingNumber: 'TRACK-123456',
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      },
    }),
    prisma.order.create({
      data: {
        userId: 'user1',
        orderNumber: 'ORD-2024-002',
        status: 'pending',
        totalPrice: 299.99,
        items: JSON.stringify([
          { productId: 'prod2', name: 'Smart Watch', quantity: 1, price: 299.99 }
        ]),
        trackingNumber: null,
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      },
    }),
    prisma.order.create({
      data: {
        userId: 'user2',
        orderNumber: 'ORD-2024-003',
        status: 'delivered',
        totalPrice: 79.99,
        items: JSON.stringify([
          { productId: 'prod3', name: 'USB-C Cable (3-pack)', quantity: 1, price: 79.99 }
        ]),
        trackingNumber: 'TRACK-789012',
        estimatedDelivery: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // delivered yesterday
      },
    }),
    prisma.order.create({
      data: {
        userId: 'user2',
        orderNumber: 'ORD-2024-004',
        status: 'processing',
        totalPrice: 449.99,
        items: JSON.stringify([
          { productId: 'prod4', name: 'Laptop Stand', quantity: 1, price: 449.99 }
        ]),
        trackingNumber: null,
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  console.log(`✓ Created ${orders.length} orders`);

  // Create sample payments
  const payments = await Promise.all([
    prisma.payment.create({
      data: {
        userId: 'user1',
        amount: 149.99,
        currency: 'USD',
        status: 'completed',
        paymentMethod: 'credit_card',
        transactionId: 'txn_2024_001_user1',
      },
    }),
    prisma.payment.create({
      data: {
        userId: 'user1',
        amount: 299.99,
        currency: 'USD',
        status: 'pending',
        paymentMethod: 'debit_card',
        transactionId: 'txn_2024_002_user1',
      },
    }),
    prisma.payment.create({
      data: {
        userId: 'user2',
        amount: 79.99,
        currency: 'USD',
        status: 'completed',
        paymentMethod: 'paypal',
        transactionId: 'txn_2024_003_user2',
      },
    }),
  ]);

  console.log(`✓ Created ${payments.length} payments`);

  // Create sample invoices
  const invoices = await Promise.all([
    prisma.invoice.create({
      data: {
        invoiceNumber: 'INV-2024-001',
        userId: 'user1',
        paymentId: payments[0].id,
        amount: 149.99,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: 'paid',
        items: JSON.stringify([
          { description: 'Wireless Headphones', amount: 149.99 }
        ]),
      },
    }),
    prisma.invoice.create({
      data: {
        invoiceNumber: 'INV-2024-002',
        userId: 'user1',
        paymentId: payments[1].id,
        amount: 299.99,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: 'sent',
        items: JSON.stringify([
          { description: 'Smart Watch', amount: 299.99 }
        ]),
      },
    }),
    prisma.invoice.create({
      data: {
        invoiceNumber: 'INV-2024-003',
        userId: 'user2',
        paymentId: payments[2].id,
        amount: 79.99,
        dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        status: 'paid',
        items: JSON.stringify([
          { description: 'USB-C Cable (3-pack)', amount: 79.99 }
        ]),
      },
    }),
  ]);

  console.log(`✓ Created ${invoices.length} invoices`);

  // Create sample conversations
  const conversations = await Promise.all([
    prisma.conversation.create({
      data: {
        userId: 'user1',
        title: 'Headphones Order Status',
        messages: {
          create: [
            {
              role: 'user',
              content: 'Where is my order ORD-2024-001?',
              agentType: null,
            },
            {
              role: 'assistant',
              content: 'Your order ORD-2024-001 (Wireless Headphones) is currently shipped and on its way. Tracking number: TRACK-123456. Expected delivery: 3 days from now.',
              agentType: 'order',
            },
          ],
        },
        conversationContext: {
          create: {
            lastAgentType: 'order',
            tokenCount: 150,
          },
        },
      },
    }),
    prisma.conversation.create({
      data: {
        userId: 'user1',
        title: 'Payment Issue',
        messages: {
          create: [
            {
              role: 'user',
              content: 'Can I get a refund for my Smart Watch order?',
              agentType: null,
            },
            {
              role: 'assistant',
              content: 'I can help with refund requests. Let me fetch your order and payment details. Your Smart Watch order is currently processing. Refunds are typically processed within 5-7 business days.',
              agentType: 'billing',
            },
          ],
        },
        conversationContext: {
          create: {
            lastAgentType: 'billing',
            tokenCount: 200,
          },
        },
      },
    }),
    prisma.conversation.create({
      data: {
        userId: 'user2',
        title: 'General Support',
        messages: {
          create: [
            {
              role: 'user',
              content: 'How do I track my delivery?',
              agentType: null,
            },
            {
              role: 'assistant',
              content: 'You can track your delivery using the tracking number provided in your order confirmation email. For order ORD-2024-003, your package was delivered yesterday.',
              agentType: 'support',
            },
          ],
        },
        conversationContext: {
          create: {
            lastAgentType: 'support',
            tokenCount: 120,
          },
        },
      },
    }),
  ]);

  console.log(`✓ Created ${conversations.length} conversations`);

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
