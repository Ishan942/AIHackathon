import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { chatService } from '../services/ChatService';
import { agentService } from '../services/AgentService';
import { supportAgent } from '../agents/SupportAgent';
import { orderAgent } from '../agents/OrderAgent';
import { billingAgent } from '../agents/BillingAgent';
import { AppError, asyncHandler } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export class ChatController {
  /**
   * POST /api/chat/messages
   * Send a new message (returns messageId, then stream separately)
   */
  sendMessage = asyncHandler(async (req: Request, res: Response) => {
    console.log('Received message:', req.body);
    const { userId, message, conversationId } = req.body;

    if (!userId || !message) {
      throw new AppError('Missing required fields: userId, message', 400);
    }

    // Create or get conversation
    let conversation = conversationId
      ? await chatService.getConversation(conversationId)
      : await chatService.createConversation(userId, `Chat - ${new Date().toLocaleString()}`);

    if (!conversation) {
      throw new AppError('Conversation not found', 404);
    }

    // Save user message
    const userMsg = await chatService.saveMessage(conversation.id, 'user', message);

    // Route message to appropriate agent
    const routing = await agentService.routeQuery(message);

    res.json({
      status: 'success',
      data: {
        messageId: userMsg.id,
        conversationId: conversation.id,
        agentType: routing.agentType,
        confidence: routing.confidence,
      },
    });
  });

  /**
   * GET /api/chat/stream/:messageId
   * Stream the agent response for a message
   */
  streamMessage = asyncHandler(async (req: Request, res: Response) => {
    const { messageId } = req.params;
    const { userId } = req.query;

    if (!messageId || !userId) {
      throw new AppError('Missing messageId or userId', 400);
    }

    // Get the message and conversation
    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: { conversation: true },
    });

    if (!message || message.conversation.userId !== userId) {
      throw new AppError('Message not found', 404);
    }

    const routing = await agentService.routeQuery(message.content);
    const history = await chatService.getConversationHistory(message.conversationId);

    // Create SSE response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Get response from appropriate agent
    let fullResponse = '';
    try {
      const onToken = (chunk: string) => {
        res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
        fullResponse += chunk;
      };

      switch (routing.agentType) {
        case 'support':
          await supportAgent.processQuery(message.content, history, onToken);
          break;
        case 'order':
          await orderAgent.processQuery(message.content, history, userId as string, onToken);
          break;
        case 'billing':
          await billingAgent.processQuery(message.content, history, userId as string, onToken);
          break;
        default:
          await supportAgent.processQuery(message.content, history, onToken);
      }

      // Save assistant message
      await chatService.saveMessage(message.conversationId, 'assistant', fullResponse, routing.agentType);
      await chatService.updateConversationContext(message.conversationId, routing.agentType, 0);

      res.write(`data: ${JSON.stringify({ type: 'end' })}\n\n`);
    } catch (error) {
      console.error('Agent processing error:', error);
      res.write(
        `data: ${JSON.stringify({
          type: 'error',
          message: 'Failed to process your request. Please try again.',
        })}\n\n`
      );
    }

    res.end();
  });

  /**
   * GET /api/chat/conversations
   * Get all conversations for a user
   */
  getConversations = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.query;

    if (!userId) {
      throw new AppError('Missing userId parameter', 400);
    }

    const conversations = await chatService.getUserConversations(userId as string);

    res.json({
      status: 'success',
      data: conversations.map((conv) => ({
        id: conv.id,
        title: conv.title,
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt,
        lastMessage: conv.messages[0]?.content || '',
      })),
    });
  });

  /**
   * GET /api/chat/conversations/:id
   * Get a specific conversation with all messages
   */
  getConversation = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const conversation = await chatService.getConversation(id);

    if (!conversation) {
      throw new AppError('Conversation not found', 404);
    }

    res.json({
      status: 'success',
      data: {
        id: conversation.id,
        title: conversation.title,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
        messages: conversation.messages,
      },
    });
  });

  /**
   * DELETE /api/chat/conversations/:id
   * Delete a conversation
   */
  deleteConversation = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const conversation = await chatService.getConversation(id);

    if (!conversation) {
      throw new AppError('Conversation not found', 404);
    }

    await chatService.deleteConversation(id);

    res.json({
      status: 'success',
      message: 'Conversation deleted',
    });
  });
}

export const chatController = new ChatController();
