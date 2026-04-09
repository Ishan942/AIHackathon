import { useState, useCallback, useEffect } from 'react';
import { chatAPI } from '../api/chatClient';

export function useChat(userId, conversationId = null) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState(conversationId);
  const [error, setError] = useState(null);

  // Load conversation history
  const loadConversation = useCallback(async (convId) => {
    try {
      setIsLoading(true);
      const conversation = await chatAPI.getConversation(convId);
      setMessages(conversation.messages || []);
      setCurrentConversationId(convId);
      setError(null);
    } catch (err) {
      setError('Failed to load conversation');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Send message
  const sendMessage = useCallback(
    async (userMessage) => {
      if (!userMessage.trim()) return;

      try {
        setIsLoading(true);
        setError(null);

        // Add user message to local state immediately
        const userMsg = {
          id: `msg-${Date.now()}`,
          role: 'user',
          content: userMessage,
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, userMsg]);

        let assistantMessage = {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          content: '',
          agentType: null,
          createdAt: new Date().toISOString(),
        };

        // First make POST request to send message and get messageId
        const response = await fetch('/api/chat/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId,
            message: userMessage,
            conversationId: currentConversationId,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to send message');
        }

        const result = await response.json();
        const { messageId, conversationId: newConversationId, agentType } = result.data;

        // Update conversation ID if new
        if (!currentConversationId && newConversationId) {
          setCurrentConversationId(newConversationId);
        }

        // Set agent type for the assistant message
        assistantMessage.agentType = agentType;

        // Now stream the response using EventSource
        return new Promise((resolve, reject) => {
          const eventSource = new EventSource(`/api/chat/stream/${messageId}?userId=${userId}`);
          
          let accumulatedResponse = '';
          
          eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'chunk') {
              accumulatedResponse += data.content;
              setMessages(prev => {
                const newMessages = [...prev];
                const lastMessage = newMessages[newMessages.length - 1];
                if (lastMessage && lastMessage.role === 'assistant') {
                  lastMessage.content = accumulatedResponse;
                } else {
                  newMessages.push({
                    id: `temp-${Date.now()}`,
                    role: 'assistant',
                    content: accumulatedResponse,
                    timestamp: new Date().toISOString(),
                  });
                }
                return newMessages;
              });
            } else if (data.type === 'end') {
              eventSource.close();
              setIsLoading(false);
              resolve();
            }
          };
          
          eventSource.onerror = (error) => {
            console.error('EventSource error:', error);
            eventSource.close();
            setError('Failed to receive response');
            setIsLoading(false);
            reject(error);
          };
        });
      } catch (err) {
        setError('Failed to send message');
        console.error(err);
        setIsLoading(false);
      }
    },
    [userId, currentConversationId]
  );

  return {
    messages,
    sendMessage,
    isLoading,
    error,
    currentConversationId,
    loadConversation,
  };
}
