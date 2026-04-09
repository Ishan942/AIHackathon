import { classifyIntent } from '../utils/aiClient';
import { toolService } from './ToolService';

export interface AgentMetadata {
  id: string;
  name: string;
  type: 'router' | 'support' | 'order' | 'billing';
  description: string;
  capabilities: string[];
}

export class AgentService {
  private agents: AgentMetadata[] = [
    {
      id: 'router-agent',
      name: 'Router Agent',
      type: 'router',
      description: 'Analyzes incoming queries and routes to appropriate agents',
      capabilities: ['Intent classification', 'Message routing', 'Fallback handling'],
    },
    {
      id: 'support-agent',
      name: 'Support Agent',
      type: 'support',
      description: 'Handles general support inquiries, FAQs, and troubleshooting',
      capabilities: [
        'FAQ lookup',
        'Troubleshooting guidance',
        'Conversation history querying',
        'General support',
      ],
    },
    {
      id: 'order-agent',
      name: 'Order Agent',
      type: 'order',
      description: 'Handles order status, tracking, and modifications',
      capabilities: [
        'Order status checking',
        'Delivery tracking',
        'Order history retrieval',
        'Order details lookup',
      ],
    },
    {
      id: 'billing-agent',
      name: 'Billing Agent',
      type: 'billing',
      description: 'Handles payments, refunds, invoices, and subscriptions',
      capabilities: [
        'Invoice lookup',
        'Refund status checking',
        'Payment history retrieval',
        'Billing inquiries',
      ],
    },
  ];

  getAvailableAgents(): AgentMetadata[] {
    return this.agents;
  }

  getAgentCapabilities(agentType: string): AgentMetadata | undefined {
    return this.agents.find((agent) => agent.type === agentType);
  }

  async routeQuery(message: string): Promise<{
    agentType: string;
    confidence: number;
    reasoning: string;
  }> {
    try {
      const { intent, confidence } = await classifyIntent(message);

      let reasoning = '';
      switch (intent) {
        case 'support':
          reasoning = 'Query related to general support, FAQs, or troubleshooting';
          break;
        case 'order':
          reasoning = 'Query related to orders, tracking, or delivery';
          break;
        case 'billing':
          reasoning = 'Query related to payments, invoices, or refunds';
          break;
        default:
          reasoning = 'General query routed to support agent as fallback';
          return {
            agentType: 'support',
            confidence: 0.5,
            reasoning,
          };
      }

      return {
        agentType: intent,
        confidence,
        reasoning,
      };
    } catch (error) {
      console.error('Routing error:', error);
      return {
        agentType: 'support',
        confidence: 0,
        reasoning: 'Error in routing, defaulting to support agent',
      };
    }
  }

  getSupportAgentSystemPrompt(conversationHistory: any[]): string {
    return `You are a helpful customer support agent for an e-commerce store. Your role is to help customers with general inquiries, FAQs, troubleshooting, and other support issues.

You have access to the following tools:
- Query conversation history to understand customer's past interactions
- Common FAQs about our products and policies

Guidelines:
- Be friendly, professional, and helpful
- Provide clear and concise answers
- If you don't know something, offer to escalate to another agent or provide contact information
- Always maintain context from the conversation history

Conversation context (recent history):
${conversationHistory.map((msg) => `${msg.role}: ${msg.content}`).join('\n')}`;
  }

  getOrderAgentSystemPrompt(conversationHistory: any[], userId: string): string {
    return `You are an order management agent for an e-commerce store. Your role is to help customers track orders, check delivery status, and handle order-related inquiries.

You have access to the following tools:
- Fetch order details by order ID
- Check delivery status and tracking information
- Retrieve all orders for a customer
- Look up orders by order number

Guidelines:
- Help customers find their orders efficiently
- Provide accurate tracking and delivery information
- Be proactive in offering solutions
- If an order is not found, suggest the customer check their email or provide an order number

Conversation context (recent history):
${conversationHistory.map((msg) => `${msg.role}: ${msg.content}`).join('\n')}`;
  }

  getBillingAgentSystemPrompt(conversationHistory: any[], userId: string): string {
    return `You are a billing and payments agent for an e-commerce store. Your role is to help customers with invoice details, refund status, payment issues, and subscription inquiries.

You have access to the following tools:
- Get invoice details
- Check refund status
- Retrieve payment history
- Look up invoices

Guidelines:
- Handle refund and payment inquiries professionally
- Provide clear information about billing status
- Explain refund timelines (typically 5-7 business days)
- Be empathetic to billing concerns
- Offer escalation if the issue requires special handling

Conversation context (recent history):
${conversationHistory.map((msg) => `${msg.role}: ${msg.content}`).join('\n')}`;
  }

  getSystemPromptForAgent(agentType: string, conversationHistory: any[], userId: string): string {
    switch (agentType) {
      case 'support':
        return this.getSupportAgentSystemPrompt(conversationHistory);
      case 'order':
        return this.getOrderAgentSystemPrompt(conversationHistory, userId);
      case 'billing':
        return this.getBillingAgentSystemPrompt(conversationHistory, userId);
      default:
        return 'You are a helpful customer support agent.';
    }
  }
}

export const agentService = new AgentService();
