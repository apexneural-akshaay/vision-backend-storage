import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import {
  OrgUsersService,
  CreateOrgUserDto,
  CreateBranchUserDto,
  UpdateBranchUserAssignmentsDto,
} from './org-users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrgGuard } from '../../common/guards/org.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('org')
@ApiBearerAuth('jwt')
@Controller('org/users')
@UseGuards(JwtAuthGuard, OrgGuard)
export class OrgUsersController {
  constructor(private service: OrgUsersService) {}

  @Get()
  findAll(@Req() req) {
    return this.service.findOrgUsers(req.user.org_id);
  }

  @Get('branch')
  findBranchUsers(@Req() req, @Query('branch_id') branchId?: string) {
    return this.service.findBranchUsers(req.user.org_id, branchId);
  }

  @Post()
  @Roles('org_admin')
  createOrgUser(@Body() dto: CreateOrgUserDto, @Req() req) {
    return this.service.createOrgUser(dto, req.user.org_id, req.user.user_id);
  }

  @Patch(':id/disable')
  @Roles('org_admin')
  disableOrgUser(@Param('id') id: string, @Req() req) {
    return this.service.disableOrgUser(id, req.user.org_id);
  }

  @Patch(':id/enable')
  @Roles('org_admin')
  enableOrgUser(@Param('id') id: string, @Req() req) {
    return this.service.enableOrgUser(id, req.user.org_id);
  }

  @Post('branch-user')
  @Roles('org_admin')
  createBranchUser(@Body() dto: CreateBranchUserDto, @Req() req) {
    return this.service.createBranchUser(dto, req.user.org_id, req.user.user_id);
  }

  @Patch('branch/:id/assignments')
  @Roles('org_admin')
  updateBranchUserAssignments(
    @Param('id') id: string,
    @Body() dto: UpdateBranchUserAssignmentsDto,
    @Req() req,
  ) {
    return this.service.updateBranchUserAssignments(id, dto, req.user.org_id);
  }

  @Patch('branch/:id/disable')
  @Roles('org_admin')
  disableBranchUser(@Param('id') id: string, @Req() req) {
    return this.service.disableBranchUser(id, req.user.org_id);
  }

  @Patch('branch/:id/enable')
  @Roles('org_admin')
  enableBranchUser(@Param('id') id: string, @Req() req) {
    return this.service.enableBranchUser(id, req.user.org_id);
  }
}
