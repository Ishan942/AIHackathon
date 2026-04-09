import { streamAgentResponse } from '../utils/aiClient';
import { toolService } from '../services/ToolService';
import { agentService } from '../services/AgentService';

export class SupportAgent {
  async processQuery(
    userMessage: string,
    conversationHistory: any[],
    onToken: (chunk: string) => void
  ): Promise<string> {
    const systemPrompt = agentService.getSupportAgentSystemPrompt(conversationHistory);

    try {
      let fullResponse = '';
      await streamAgentResponse('gpt-3.5-turbo', systemPrompt, userMessage, (chunk) => {
        fullResponse += chunk;
        onToken(chunk);
      });

      return fullResponse;
    } catch (error) {
      console.error('Support agent error:', error);
      throw error;
    }
  }
}

export const supportAgent = new SupportAgent();
