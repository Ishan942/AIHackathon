# AI Customer Support Backend

Multi-agent customer support system backend built with Express.js, Prisma, and OpenAI SDK.

## Architecture

- **Router Agent**: Analyzes incoming queries and classifies intent (support/order/billing)
- **Support Agent**: Handles general support inquiries, FAQs, and troubleshooting
- **Order Agent**: Manages order status, tracking, and delivery information
- **Billing Agent**: Handles payments, invoices, refunds, and subscription queries

## Tech Stack

- **Framework**: Express.js
- **Database**: SQLite with Prisma ORM
- **AI**: Vercel AI SDK + OpenAI
- **Streaming**: Server-Sent Events (SSE)
- **Language**: TypeScript

## Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API key

### Installation

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Add your OpenAI API key to .env
# OPENAI_API_KEY=sk_test_...

# Run database migrations
npm run prisma:migrate

# Seed database with mock data
npm run prisma:seed
```

### Running the Server

```bash
# Development mode (with hot reload)
npm run dev

# Build for production
npm build

# Start production server
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### Health Check
```
GET /api/health
```

### Chat
```
POST /api/chat/messages
- Body: { userId, message, conversationId? }
- Returns: SSE stream with agent response

GET /api/chat/conversations?userId=<userId>
- Returns: List of user's conversations

GET /api/chat/conversations/<conversationId>
- Returns: Conversation with message history

DELETE /api/chat/conversations/<conversationId>
- Deletes a conversation
```

### Agents
```
GET /api/agents
- Returns: List of available agents

GET /api/agents/<type>/capabilities
- Returns: Agent capabilities (support/order/billing)
```

## Database Schema

### Tables
- **Conversation**: User conversations
- **Message**: Individual messages in conversations
- **ConversationContext**: Context and state for conversations
- **Order**: Customer orders with status and tracking
- **Payment**: Payment records
- **Invoice**: Invoice records
- **Refund**: Refund requests and status

## Environment Variables

```env
# Database
DATABASE_URL="file:./dev.db"

# Server
PORT=3000
NODE_ENV="development"

# OpenAI API
OPENAI_API_KEY="your_openai_api_key_here"

# CORS
FRONTEND_URL="http://localhost:5173"
```

## Project Structure

```
src/
├── middleware/
│   ├── errorHandler.ts    # Error handling & async wrapper
│   └── requestLogger.ts   # Request logging
├── controllers/
│   ├── ChatController.ts  # Chat endpoints
│   └── AgentController.ts # Agent metadata endpoints
├── services/
│   ├── ChatService.ts     # Message & conversation management
│   ├── AgentService.ts    # Router agent & prompts
│   └── ToolService.ts     # Database tools for agents
├── agents/
│   ├── SupportAgent.ts    # Support agent implementation
│   ├── OrderAgent.ts      # Order agent implementation
│   └── BillingAgent.ts    # Billing agent implementation
├── utils/
│   └── aiClient.ts        # OpenAI SDK setup
└── index.ts               # Main Express app
```

## Error Handling

All errors are caught by the error handler middleware and return standardized responses:

```json
{
  "status": "error",
  "statusCode": 500,
  "message": "Error message",
  "timestamp": "2024-04-09T10:30:00Z"
}
```

## Key Features

✓ Multi-agent routing based on intent classification
✓ Real-time SSE streaming responses
✓ Conversation persistence and history
✓ Context-aware agent responses
✓ Tool-based data access (orders, payments, invoices)
✓ Error handling and logging
✓ SQLite for lightweight storage

## Development Notes

- Agents are context-aware and access conversation history
- Order/Billing agents automatically fetch relevant data from DB
- Conversation history is limited to last 10 messages for token efficiency
- All agent interactions are logged and persisted

## Future Enhancements

- Token-aware context compaction
- Rate limiting
- User authentication
- Advanced analytics
- Monorepo setup with Hono RPC
