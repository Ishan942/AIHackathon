import React, { useEffect } from 'react';
import { useConversations } from '../hooks/useConversations';
import '../styles/ConversationHistory.module.css';

export default function ConversationHistory({ userId, onSelectConversation, currentConversationId }) {
  const { conversations, loadConversations, deleteConversation, isLoading, error } =
    useConversations(userId);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleNewConversation = () => {
    onSelectConversation(null);
  };

  const handleDelete = (e, conversationId) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this conversation?')) {
      deleteConversation(conversationId);
    }
  };

  return (
    <div className="conversation-history">
      <div className="history-header">
        <h3>Conversations</h3>
        <button className="new-chat-btn" onClick={handleNewConversation}>
          + New Chat
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="conversations-list">
        {isLoading ? (
          <p className="loading">Loading conversations...</p>
        ) : conversations.length === 0 ? (
          <p className="empty">No conversations yet</p>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              className={`conversation-item ${currentConversationId === conv.id ? 'active' : ''}`}
              onClick={() => onSelectConversation(conv.id)}
            >
              <div className="conversation-text">
                <div className="conversation-title">{conv.title}</div>
                <div className="conversation-preview">{conv.lastMessage?.substring(0, 50)}...</div>
              </div>
              <button
                className="delete-btn"
                onClick={(e) => handleDelete(e, conv.id)}
                title="Delete conversation"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
