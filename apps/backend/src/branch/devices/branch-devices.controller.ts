import { Controller, Get, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { BranchDevicesService, CreateDeviceDto } from './branch-devices.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BranchGuard } from '../../common/guards/branch.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('branch/devices')
@UseGuards(JwtAuthGuard, BranchGuard)
export class BranchDevicesController {
  constructor(private service: BranchDevicesService) {}

  @Get()
  findAll(@Req() req) {
    return this.service.findAll(req.user.branch_id);
  }

  @Post()
  @Roles('branch_admin')
  create(@Body() dto: CreateDeviceDto, @Req() req) {
    return this.service.create(dto, req.user.branch_id);
  }
}
