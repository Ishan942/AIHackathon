# AI-Powered Customer Support System

A fullstack multi-agent customer support system built with Express.js, React, SQLite, and OpenAI.

## 🎯 Overview

This system demonstrates a sophisticated multi-agent architecture where:

1. **Router Agent** analyzes incoming customer queries and classifies their intent
2. **Specialized Sub-Agents** handle specific domains:
   - **Support Agent**: General inquiries & FAQs
   - **Order Agent**: Order tracking & management
   - **Billing Agent**: Payments, invoices & refunds

Each agent has access to relevant tools (database queries) and maintains conversation context for personalized responses.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                   │
│  ┌──────────────────┐  ┌──────────────────────────────────┐  │
│  │  Chat Component  │  │  Conversation History Sidebar    │  │
│  └────────┬─────────┘  └──────────┬───────────────────────┘  │
└───────────┼─────────────────────────┼──────────────────────────┘
            │                         │
            │ SSE Stream / REST API   │
            │                         │
┌───────────▼─────────────────────────▼──────────────────────────┐
│                   Backend (Express.js)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Chat Controller & Agent Controller                      │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  Router Agent                                            │  │
│  │  ├─ Intent Classification (OpenAI)                       │  │
│  │  └─ Delegate to Sub-Agent                               │  │
│  │                                                          │  │
│  │  Support Agent │ Order Agent │ Billing Agent             │  │
│  │  ├─ Tools      │ ├─ Tools    │ ├─ Tools                 │  │
│  │  │             │ │           │ │                         │  │
│  │  └─DB Queries  │ └─DB Queries│ └─DB Queries             │  │
│  └──────────┬──────────────────────┬──────────────────┤──────┘  │
│             │                      │                  │          │
└─────────────▼──────────────────────▼──────────────────▼──────────┘
              │
┌─────────────▼────────────────────────────────────────┐
│              SQLite Database                         │
│  ├─ Conversations & Messages                        │
│  ├─ Orders (with tracking info)                     │
│  ├─ Payments & Invoices                             │
│  └─ Refund Requests                                 │
└───────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
ai-customer-support/
├── backend/                    # Express.js server
│   ├── src/
│   │   ├── middleware/         # Error handling, logging
│   │   ├── controllers/        # API route handlers
│   │   ├── services/           # Business logic
│   │   ├── agents/             # Multi-agent implementation
│   │   ├── utils/              # AI client setup
│   │   └── index.ts            # Main Express app
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.js             # Mock data seeding
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── README.md
│
└── frontend/                   # React + Vite app
    ├── src/
    │   ├── components/         # React components
    │   ├── hooks/              # Custom React hooks
    │   ├── api/                # API client
    │   ├── styles/             # CSS modules
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API key

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Add your OpenAI API key
echo "OPENAI_API_KEY=sk_test_..." >> .env

# Run migrations and seed database
npm run prisma:migrate
npm run prisma:seed

# Start development server
npm run dev
```

Backend runs on `http://localhost:3000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`

## 🔌 API Endpoints

### Health Check
```
GET /api/health
```

### Chat
```
POST /api/chat/messages
Body: { userId: string, message: string, conversationId?: string }
Returns: SSE stream with agent response tokens

GET /api/chat/conversations?userId=<userId>
Returns: Array of user's conversations

GET /api/chat/conversations/<conversationId>
Returns: Single conversation with message history

DELETE /api/chat/conversations/<conversationId>
Soft deletes a conversation
```

### Agents
```
GET /api/agents
Returns: List of all agents with metadata

GET /api/agents/<type>/capabilities
Returns: Specific agent's capabilities and tools
```

## 💾 Database

SQLite with Prisma ORM. Seeded with sample data:

- **2 users** with different order histories
- **4 orders** at various stages (pending/shipped/delivered)
- **3 payments** with different statuses
- **3 invoices** with billing information
- **3 sample conversations** with messages

## 🤖 Agent System

### Intent Classification
The Router Agent classifies queries into:
- `support` - FAQs, troubleshooting, general help
- `order` - Order status, tracking, delivery
- `billing` - Payments, invoices, refunds
- `general` - Fallback for unclassified

### Agent Tools

**Support Agent**
- Query conversation history
- Access common FAQs

**Order Agent**
- Fetch order details
- Check delivery status
- Get orders by user
- Look up by order number

**Billing Agent**
- Get invoice details
- Check refund status
- Retrieve payment history
- Get invoices by user

## 🎨 UI Features

- Real-time message streaming with typing indicator
- Agent type badges (Support/Order/Billing)
- Conversation history sidebar
- Message timestamps
- Error handling with user-friendly messages
- Responsive design (desktop & mobile)

## ⚙️ Key Technologies

| Layer | Technology | Why |
|-------|-----------|------|
| Frontend | React 18 + Vite | Fast dev experience, modern tooling |
| Backend | Express.js | Lightweight, great for SSE |
| Database | SQLite + Prisma | No external setup, type-safe ORM |
| AI | Vercel AI SDK + OpenAI | Native streaming support |
| Streaming | SSE | Simple, unidirectional, perfect for agents |

## 🔐 Security Considerations

- ✅ Environment variables for sensitive data
- ✅ Error handling without exposing internals
- ✅ Request validation on input
- ⚠️ TODO: User authentication
- ⚠️ TODO: Rate limiting
- ⚠️ TODO: CORS configuration

## 📊 Error Handling

### Frontend
- Network errors display as toast notifications
- SSE disconnection handled gracefully
- Validation on user input

### Backend
- Try-catch wrappers on all async operations
- Standardized error response format
- Request logging for debugging
- Fallback agents for routing failures

## 🧪 Testing the System

### Manual Testing Flow

1. Start backend: `npm run dev` (in backend folder)
2. Start frontend: `npm run dev` (in frontend folder)
3. Open http://localhost:5173
4. Try these test queries:

```
Support Agent:
- "What's your return policy?"
- "How do I track my order?"

Order Agent:
- "Where is order ORD-2024-001?"
- "Check status of my orders"

Billing Agent:
- "What's my invoice INV-2024-001?"
- "Can I get a refund?"
```

### Database Verification

```bash
# Connect to SQLite directly
sqlite3 backend/dev.db

# View tables
.tables

# Check orders
SELECT * FROM "Order";

# Check conversations
SELECT * FROM "Conversation";
```

## 📝 Environment Variables

### Backend (.env)
```env
DATABASE_URL="file:./dev.db"
PORT=3000
NODE_ENV="development"
OPENAI_API_KEY="sk_test_..."
FRONTEND_URL="http://localhost:5173"
```

### Frontend (.env)
```env
VITE_API_URL="http://localhost:3000/api"
```

## 🚀 Production Deployment

### Backend
```bash
npm run build
npm start
```

### Frontend
```bash
npm run build
# Deploy dist/ folder to any static host
```

## 📚 Documentation

- [Backend README](./backend/README.md) - Detailed backend architecture
- [Frontend README](./frontend/README.md) - React components & hooks

## 🎓 Key Concepts Demonstrated

✅ **Multi-Agent Architecture** - Router delegates to specialized agents  
✅ **Intent Classification** - AI-powered message routing  
✅ **Tool-Based Agents** - Agents have access to database tools  
✅ **Context Awareness** - Agents maintain conversation history  
✅ **Streaming Responses** - Real-time token streaming via SSE  
✅ **Error Handling** - Comprehensive error handling throughout  
✅ **Database Persistence** - Conversation history stored in SQLite  
✅ **Responsive UI** - Works on mobile and desktop  

## 🔮 Future Enhancements

- [ ] Monorepo setup with Turborepo (bonus: +30 points)
- [ ] Rate limiting implementation
- [ ] Unit/integration tests
- [ ] Context compaction when approaching token limits
- [ ] Show AI reasoning process
- [ ] Live deployment (Vercel/Railway)
- [ ] User authentication with JWT
- [ ] Real-time typing indicators
- [ ] File upload support
- [ ] Voice input/output

## 📸 Demo

See `LOOM_VIDEO_LINK` for a 2-5 minute walkthrough.

## 📄 License

MIT

## 👨‍💻 Author

Built as part of AI Hackathon 2024

---

**Note**: This is a demonstration project. For production use, add authentication, rate limiting, and more robust error handling.
