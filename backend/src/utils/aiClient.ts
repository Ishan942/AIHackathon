import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export { openai };

export async function classifyIntent(message: string): Promise<{ intent: string; confidence: number }> {
  try {
    console.log('Classifying intent for message:', message);
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are a customer support routing agent. Classify the user's intent into one of these categories: "support", "order", "billing", or "general".
Respond in JSON format: { "intent": "category", "confidence": number_0_to_1 }`,
        },
        {
          role: 'user',
          content: message,
        },
      ],
      temperature: 0.3,
    });

    const response = completion.choices[0]?.message?.content || '';
    const parsed = JSON.parse(response);
    return {
      intent: parsed.intent || 'general',
      confidence: parsed.confidence || 0.5,
    };
  } catch (error) {
    console.error('Intent classification error:', error);
    return { intent: 'general', confidence: 0 };
  }
}

export async function streamAgentResponse(
  model: string,
  systemPrompt: string,
  userMessage: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  try {
    const stream = await openai.chat.completions.create({
      model: model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      stream: true,
      temperature: 0.7,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        onChunk(content);
      }
    }
  } catch (error) {
    console.error('Stream error:', error);
    throw error;
  }
}
