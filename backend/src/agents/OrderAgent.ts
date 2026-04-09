import { streamAgentResponse } from '../utils/aiClient';
import { toolService } from '../services/ToolService';
import { agentService } from '../services/AgentService';

export class OrderAgent {
  async processQuery(
    userMessage: string,
    conversationHistory: any[],
    userId: string,
    onToken: (chunk: string) => void
  ): Promise<string> {
    // Check if the message contains an order number or ID
    const orderMatch = userMessage.match(/ORD-\d+-\d+|order\s*#?\s*(\d+)/i);
    let orderContext = '';

    if (orderMatch) {
      try {
        const orderNumber = orderMatch[0].toUpperCase();
        const order = await toolService.getOrderByNumber(orderNumber);
        if (order) {
          orderContext = `\n\nOrder found in system: ${JSON.stringify(order, null, 2)}`;
        }
      } catch (error) {
        console.error('Error fetching order:', error);
      }
    }

    const systemPrompt = agentService.getOrderAgentSystemPrompt(conversationHistory, userId) + orderContext;

    try {
      let fullResponse = '';
      await streamAgentResponse('gpt-3.5-turbo', systemPrompt, userMessage, (chunk) => {
        fullResponse += chunk;
        onToken(chunk);
      });

      return fullResponse;
    } catch (error) {
      console.error('Order agent error:', error);
      throw error;
    }
  }
}

export const orderAgent = new OrderAgent();
