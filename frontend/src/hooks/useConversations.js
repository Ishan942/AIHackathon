import { useState, useCallback } from 'react';
import { chatAPI } from '../api/chatClient';

export function useConversations(userId) {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load all conversations
  const loadConversations = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await chatAPI.getConversations(userId);
      setConversations(data);
      setError(null);
    } catch (err) {
      setError('Failed to load conversations');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Delete conversation
  const deleteConversation = useCallback(
    async (conversationId) => {
      try {
        await chatAPI.deleteConversation(conversationId);
        setConversations((prev) => prev.filter((conv) => conv.id !== conversationId));
      } catch (err) {
        setError('Failed to delete conversation');
        console.error(err);
      }
    },
    []
  );

  // Add new conversation to list
  const addConversation = useCallback((conversation) => {
    setConversations((prev) => [conversation, ...prev]);
  }, []);

  return {
    conversations,
    loadConversations,
    deleteConversation,
    addConversation,
    isLoading,
    error,
  };
}
