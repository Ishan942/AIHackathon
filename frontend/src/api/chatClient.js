import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const chatAPI = {
  // Send message and get SSE stream
  async sendMessage(userId, message, conversationId) {
    return new Promise((resolve, reject) => {
      axios
        .post(`${API_BASE_URL}/chat/messages`, {
          userId,
          message,
          conversationId,
        })
        .then((response) => {
          resolve(response.data);
        })
        .catch(reject);
    });
  },

  // Get user conversations
  async getConversations(userId) {
    const { data } = await apiClient.get('/chat/conversations', {
      params: { userId },
    });
    return data.data;
  },

  // Get specific conversation
  async getConversation(conversationId) {
    const { data } = await apiClient.get(`/chat/conversations/${conversationId}`);
    return data.data;
  },

  // Delete conversation
  async deleteConversation(conversationId) {
    await apiClient.delete(`/chat/conversations/${conversationId}`);
  },

  // Stream message (SSE)
  streamMessage(userId, message, conversationId, onData, onError) {
    const eventSource = new EventSource(
      `${API_BASE_URL}/chat/messages?userId=${userId}&message=${encodeURIComponent(message)}&conversationId=${conversationId || ''}`
    );

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onData(data);
      } catch (error) {
        console.error('Failed to parse SSE data:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      onError(error);
      eventSource.close();
    };

    return eventSource;
  },
};

export const agentAPI = {
  // Get all agents
  async getAgents() {
    const { data } = await apiClient.get('/agents');
    return data.data;
  },

  // Get agent capabilities
  async getAgentCapabilities(agentType) {
    const { data } = await apiClient.get(`/agents/${agentType}/capabilities`);
    return data.data;
  },
};

export default apiClient;
