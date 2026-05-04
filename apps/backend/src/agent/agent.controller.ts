import { Controller, Post, Get, Body, Query, UseGuards, Req } from '@nestjs/common';
import { AgentService, RegisterAgentDto, HeartbeatDto, PushEventDto } from './agent.service';
import { AgentGuard } from '../common/guards/agent.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MacAgent } from '../entities/mac-agent.entity';

@Controller('agent')
@UseGuards(AgentGuard)
export class AgentController {
  constructor(
    private service: AgentService,
    @InjectRepository(MacAgent) private macRepo: Repository<MacAgent>,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterAgentDto, @Req() req) {
    return this.service.register(req.agent, dto);
  }

  @Post('heartbeat')
  heartbeat(@Body() dto: HeartbeatDto, @Req() req) {
    return this.service.heartbeat(req.agent, dto);
  }

  @Get('jobs')
  getJobs(@Req() req) {
    return this.service.getJobs(req.agent);
  }

  @Get('presigned-url')
  getPresignedUrl(
    @Req() req,
    @Query('deployment_id') deploymentId: string,
    @Query('filename') filename: string,
  ) {
    return this.service.getPresignedUrl(req.agent, deploymentId, filename);
  }

  @Post('event')
  pushEvent(@Body() dto: PushEventDto, @Req() req) {
    return this.service.pushEvent(req.agent, dto);
  }
}
