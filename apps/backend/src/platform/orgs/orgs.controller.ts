import { Controller, Get, Post, Patch, Body, Param, UseGuards, Req } from '@nestjs/common';
import { OrgsService } from './orgs.service';
import { CreateOrgDto, CreateOrgAdminDto, UpdateOrgDto } from './orgs.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PlatformGuard } from '../../common/guards/platform.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('platform/orgs')
@UseGuards(JwtAuthGuard, PlatformGuard)
export class OrgsController {
  constructor(private service: OrgsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles('super_admin')
  create(@Body() dto: CreateOrgDto, @Req() req) {
    return this.service.create(dto, req.user.user_id);
  }

  @Patch(':id')
  @Roles('super_admin')
  update(@Param('id') id: string, @Body() dto: UpdateOrgDto) {
    return this.service.update(id, dto);
  }

  @Patch(':id/disable')
  @Roles('super_admin')
  disable(@Param('id') id: string) {
    return this.service.disable(id);
  }

  @Post(':id/org-admin')
  @Roles('super_admin')
  createOrgAdmin(@Param('id') id: string, @Body() dto: CreateOrgAdminDto, @Req() req) {
    return this.service.createOrgAdmin(id, dto, req.user.user_id);
  }
}
