import React from 'react';
import '../styles/MessageItem.module.css';

export default function MessageItem({ message }) {
  const isUser = message.role === 'user';
  const agentTypeLabel =
    message.agentType === 'support'
      ? '🆘 Support'
      : message.agentType === 'order'
        ? '📦 Order'
        : message.agentType === 'billing'
          ? '💳 Billing'
          : null;

  return (
    <div className={`message ${message.role} ${isUser ? 'user' : 'assistant'}`}>
      <div className="message-content">
        {!isUser && agentTypeLabel && <div className="agent-badge">{agentTypeLabel}</div>}
        <p>{message.content}</p>
        {message.createdAt && (
          <div className="message-time">
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        )}
      </div>
    </div>
  );
}
