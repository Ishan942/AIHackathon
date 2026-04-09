import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import { chatController } from './controllers/ChatController';
import { agentController } from './controllers/AgentController';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(requestLogger);

// Routes
// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// Chat routes
app.post('/api/chat/messages', chatController.sendMessage);
app.get('/api/chat/stream/:messageId', chatController.streamMessage);
app.get('/api/chat/conversations', chatController.getConversations);
app.get('/api/chat/conversations/:id', chatController.getConversation);
app.delete('/api/chat/conversations/:id', chatController.deleteConversation);

// Agent routes
app.get('/api/agents', agentController.getAgents);
app.get('/api/agents/:type/capabilities', agentController.getAgentCapabilities);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    status: 'error',
    message: `Route not found: ${req.method} ${req.path}`,
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation:`);
  console.log(`   - Health: GET /api/health`);
  console.log(`   - Chat: POST /api/chat/messages`);
  console.log(`   - Conversations: GET /api/chat/conversations`);
  console.log(`   - Agents: GET /api/agents`);
});

export default app;
