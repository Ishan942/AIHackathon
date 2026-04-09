import React, { useState, useEffect } from 'react';
import Chat from './components/Chat';
import ConversationHistory from './components/ConversationHistory';
import './App.css';

export default function App() {
  const [userId] = useState('user1'); // In real app, this would come from auth
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSelectConversation = (convId) => {
    setCurrentConversationId(convId);
    setRefreshKey((prev) => prev + 1);
  };

  const handleNewConversation = (newConversationId) => {
    setCurrentConversationId(newConversationId);
    // Refresh conversation history
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="app">
      <div className="app-header">
        <h1>🤖 AI Customer Support</h1>
        <p>Multi-Agent Support System</p>
      </div>

      <div className="app-container">
        <ConversationHistory
          key={refreshKey}
          userId={userId}
          onSelectConversation={handleSelectConversation}
          currentConversationId={currentConversationId}
        />

        <Chat
          userId={userId}
          conversationId={currentConversationId}
          onNewConversation={handleNewConversation}
        />
      </div>
    </div>
  );
}
