import { Controller, Get, Post, Patch, Body, Param, UseGuards, Req } from '@nestjs/common';
import { BranchDeploymentsService, CreateDeploymentDto } from './branch-deployments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BranchGuard } from '../../common/guards/branch.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MacAgent } from '../../entities/mac-agent.entity';

@Controller('branch')
@UseGuards(JwtAuthGuard, BranchGuard)
export class BranchDeploymentsController {
  constructor(
    private service: BranchDeploymentsService,
    @InjectRepository(MacAgent) private macRepo: Repository<MacAgent>,
  ) {}

  @Get('deployments')
  findAll(@Req() req) {
    return this.service.findAll(req.user.branch_id);
  }

  @Post('deployments')
  @Roles('branch_admin')
  create(@Body() dto: CreateDeploymentDto, @Req() req) {
    return this.service.create(dto, req.user.branch_id, req.user.org_id);
  }

  @Patch('deployments/:id/stop')
  @Roles('branch_admin')
  stop(@Param('id') id: string, @Req() req) {
    return this.service.stop(id, req.user.branch_id);
  }

  @Get('mac-agent/status')
  async macStatus(@Req() req) {
    return this.macRepo.findOne({
      where: { branch_id: req.user.branch_id },
      select: ['id', 'status', 'last_heartbeat', 'ip_local', 'agent_version', 'os_version'],
    });
  }
}
