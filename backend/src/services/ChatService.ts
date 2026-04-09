import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ChatService {
  async createConversation(userId: string, title: string = 'New Conversation') {
    const conversation = await prisma.conversation.create({
      data: {
        userId,
        title,
        conversationContext: {
          create: {
            tokenCount: 0,
          },
        },
      },
      include: {
        conversationContext: true,
      },
    });

    return conversation;
  }

  async getConversation(conversationId: string) {
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        conversationContext: true,
      },
    });

    if (!conversation || conversation.deletedAt) {
      return null;
    }

    return conversation;
  }

  async getUserConversations(userId: string) {
    const conversations = await prisma.conversation.findMany({
      where: {
        userId,
        deletedAt: null,
      },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return conversations;
  }

  async saveMessage(
    conversationId: string,
    role: 'user' | 'assistant',
    content: string,
    agentType?: string
  ) {
    const message = await prisma.message.create({
      data: {
        conversationId,
        role,
        content,
        agentType,
      },
    });

    // Update conversation timestamp
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return message;
  }

  async getConversationHistory(conversationId: string) {
    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
    });

    return messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
  }

  async deleteConversation(conversationId: string) {
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { deletedAt: new Date() },
    });
  }

  async updateConversationContext(conversationId: string, agentType: string, tokenCount: number) {
    const context = await prisma.conversationContext.update({
      where: { conversationId },
      data: {
        lastAgentType: agentType,
        tokenCount,
      },
    });

    return context;
  }
}

export const chatService = new ChatService();
