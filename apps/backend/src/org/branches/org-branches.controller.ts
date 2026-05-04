import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { OrgBranchesService, CreateBranchDto } from './org-branches.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrgGuard } from '../../common/guards/org.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('org/branches')
@UseGuards(JwtAuthGuard, OrgGuard)
export class OrgBranchesController {
  constructor(private service: OrgBranchesService) {}

  @Get()
  findAll(@Req() req) {
    return this.service.findAll(req.user.org_id);
  }

  @Post()
  @Roles('org_admin')
  create(@Body() dto: CreateBranchDto, @Req() req) {
    return this.service.create(dto, req.user.org_id);
  }
}
