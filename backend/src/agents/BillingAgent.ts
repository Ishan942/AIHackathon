import { streamAgentResponse } from '../utils/aiClient';
import { toolService } from '../services/ToolService';
import { agentService } from '../services/AgentService';

export class BillingAgent {
  async processQuery(
    userMessage: string,
    conversationHistory: any[],
    userId: string,
    onToken: (chunk: string) => void
  ): Promise<string> {
    // Fetch user's recent payments and invoices for context
    let billingContext = '';
    try {
      const payments = await toolService.getPaymentsByUser(userId);
      const invoices = await toolService.getInvoicesByUser(userId);

      if (payments.length > 0 || invoices.length > 0) {
        billingContext = `\n\nCustomer billing information:\nRecent Payments: ${JSON.stringify(payments.slice(0, 3), null, 2)}\nRecent Invoices: ${JSON.stringify(invoices.slice(0, 3), null, 2)}`;
      }
    } catch (error) {
      console.error('Error fetching billing info:', error);
    }

    const systemPrompt = agentService.getBillingAgentSystemPrompt(conversationHistory, userId) + billingContext;

    try {
      let fullResponse = '';
      await streamAgentResponse('gpt-3.5-turbo', systemPrompt, userMessage, (chunk) => {
        fullResponse += chunk;
        onToken(chunk);
      });

      return fullResponse;
    } catch (error) {
      console.error('Billing agent error:', error);
      throw error;
    }
  }
}

export const billingAgent = new BillingAgent();
