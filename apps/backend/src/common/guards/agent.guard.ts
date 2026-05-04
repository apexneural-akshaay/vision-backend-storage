import {
  Injectable, CanActivate, ExecutionContext, UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MacAgent } from '../../entities/mac-agent.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AgentGuard implements CanActivate {
  constructor(
    @InjectRepository(MacAgent) private macRepo: Repository<MacAgent>,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const authHeader = req.headers['authorization'];
    if (!authHeader?.startsWith('Bearer ')) throw new UnauthorizedException();

    const token = authHeader.slice(7);
    // Find agent by branch_id from body/query, then verify token
    const branchId = req.body?.branch_id || req.query?.branch_id || req.params?.branch_id;

    // For register endpoint, we need to find by a different means
    // For all other endpoints, agent is already registered — find by token scan
    // We store bcrypt hash — compare against all active agents (limited set)
    const agents = await this.macRepo.find({ where: { status: 'active' } });
    for (const agent of agents) {
      const match = await bcrypt.compare(token, agent.secret_token);
      if (match) {
        req.agent = agent;
        return true;
      }
    }

    // Allow register even if inactive (token was pre-generated)
    const allAgents = await this.macRepo.find();
    for (const agent of allAgents) {
      const match = await bcrypt.compare(token, agent.secret_token);
      if (match) {
        req.agent = agent;
        return true;
      }
    }

    throw new UnauthorizedException('Invalid agent token');
  }
}
