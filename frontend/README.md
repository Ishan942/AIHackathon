# AI Customer Support Frontend

React + Vite frontend for the multi-agent customer support system.

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Styling**: CSS Modules

## Setup

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install
```

### Running the App

```bash
# Development server (port 5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Configuration

The app connects to the backend API at `http://localhost:3000/api` by default.

To change the API URL, create a `.env` file:

```env
VITE_API_URL=http://localhost:3000/api
```

## Features

✓ Real-time chat interface
✓ SSE streaming responses from agents
✓ Conversation history management
✓ Agent type indicators (Support/Order/Billing)
✓ Typing indicators
✓ Message timestamps
✓ Responsive design

## Project Structure

```
src/
├── components/
│   ├── Chat.jsx                    # Main chat interface
│   ├── ConversationHistory.jsx     # Sidebar with conversations
│   └── MessageItem.jsx             # Individual message component
├── hooks/
│   ├── useChat.js                  # Chat state & SSE handling
│   └── useConversations.js         # Conversation management
├── api/
│   └── chatClient.js               # API client for backend
├── styles/
│   ├── Chat.module.css             # Chat component styles
│   ├── ConversationHistory.module.css
│   ├── MessageItem.module.css      # Message styles
│   └── ConversationHistory.module.css
├── App.jsx                         # Main app component
├── App.css                         # App styling
├── main.jsx                        # React entry point
└── index.css                       # Global styles
```

## Components

### Chat
Main chat interface displaying messages and handling input.

- Displays user and assistant messages
- Shows agent type badges
- Real-time message streaming
- Typing indicators
- "Agent is thinking..." indicator

### ConversationHistory
Sidebar showing previous conversations.

- List of recent conversations
- Delete conversation option
- New chat button
- Active conversation highlighting

### MessageItem
Individual message component.

- User/assistant styling
- Agent type badge
- Message timestamp
- Responsive layout

## Hooks

### useChat
Manages chat state and message handling.

```javascript
const { 
  messages,           // Array of messages
  sendMessage,        // Function to send message
  isLoading,          // Loading state
  error,              // Error message
  currentConversationId,
  loadConversation    // Load previous conversation
} = useChat(userId, conversationId);
```

### useConversations
Manages conversation list.

```javascript
const {
  conversations,      // List of conversations
  loadConversations,  // Load all conversations
  deleteConversation, // Delete a conversation
  addConversation,    // Add new conversation
  isLoading,
  error
} = useConversations(userId);
```

## API Integration

The frontend communicates with the backend via:

1. **REST endpoints** for CRUD operations (conversations, agents)
2. **Server-Sent Events (SSE)** for streaming agent responses

See `src/api/chatClient.js` for all API methods.

## Styling

- **CSS Modules**: Component-scoped styling
- **Responsive Design**: Mobile-first approach
- **Color Scheme**: Purple gradient (#667eea - #764ba2)
- **Typography**: System fonts for performance

## User ID

Currently hardcoded as `user1`. In production, this should come from:
- Authentication system
- User session
- JWT token

Update in `src/App.jsx`:
```javascript
const [userId] = useState('user1'); // Replace with auth
```

## Error Handling

- Network errors display in toast-style messages
- Graceful SSE disconnection handling
- Fallback to support agent on routing errors

## Performance Optimizations

- Lazy message rendering
- SSE streaming for real-time updates
- Conversation history virtualization (future)
- Image optimization with WebP (future)

## Browser Support

- Chrome/Edge 88+
- Firefox 78+
- Safari 14+

## Known Limitations

- User ID is hardcoded (needs auth system)
- No offline mode
- No message search
- No conversation pinning

## Future Enhancements

- User authentication & authorization
- Message search functionality
- Conversation insights dashboard
- File upload support
- Voice input/output
