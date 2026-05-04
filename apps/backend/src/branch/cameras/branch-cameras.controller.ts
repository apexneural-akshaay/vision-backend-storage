import { Controller, Get, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { BranchCamerasService, CreateCameraDto } from './branch-cameras.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BranchGuard } from '../../common/guards/branch.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('branch')
@UseGuards(JwtAuthGuard, BranchGuard)
export class BranchCamerasController {
  constructor(private service: BranchCamerasService) {}

  @Get('devices/:deviceId/cameras')
  findByDevice(@Param('deviceId') deviceId: string, @Req() req) {
    return this.service.findByDevice(deviceId, req.user.branch_id);
  }

  @Post('cameras')
  @Roles('branch_admin')
  create(@Body() dto: CreateCameraDto, @Req() req) {
    return this.service.create(dto, req.user.branch_id);
  }
}
