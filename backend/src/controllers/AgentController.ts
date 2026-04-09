import { Request, Response } from 'express';
import { agentService } from '../services/AgentService';
import { asyncHandler, AppError } from '../middleware/errorHandler';

export class AgentController {
  /**
   * GET /api/agents
   * List all available agents
   */
  getAgents = asyncHandler(async (req: Request, res: Response) => {
    const agents = agentService.getAvailableAgents();

    res.json({
      status: 'success',
      data: agents,
    });
  });

  /**
   * GET /api/agents/:type/capabilities
   * Get capabilities of a specific agent type
   */
  getAgentCapabilities = asyncHandler(async (req: Request, res: Response) => {
    const { type } = req.params;

    const agent = agentService.getAgentCapabilities(type);

    if (!agent) {
      throw new AppError(`Agent type "${type}" not found`, 404);
    }

    res.json({
      status: 'success',
      data: agent,
    });
  });
}

export const agentController = new AgentController();
